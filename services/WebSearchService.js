const https = require('https');
const {
  VERIFIED_SAP_TABLES,
  HALLUCINATED_SAP_OBJECTS
} = require('./VerifiedSapObjectRegistry.js');

// ── 1. Search Query Planner & Request Classifier ──────────────────────────────
class SearchQueryPlanner {
  static classifyRequest(queryText) {
    const text = (queryText || '').trim().toLowerCase();

    // Check for EWM storage bin limits / mixed storage / quant / SKU / HU capacity
    if (
      (text.includes('mixed') || text.includes('quant') || text.includes('sku') || text.includes('hu') || text.includes('handling unit') || text.includes('storage bin') || text.includes('storage type')) &&
      (text.includes('max') || text.includes('limit') || text.includes('number of') || text.includes('allow') || text.includes('capacity') || text.includes('section'))
    ) {
      return {
        type: 'SAP_EWM_STORAGE_BIN_LIMITS',
        confidence: 0.95,
        hasNumericalLimit: /\b\d+\b/.test(text)
      };
    }

    // Check for SAP Transaction Code or Message ID patterns
    const tcodeMatch = queryText.match(/(?:\/SCWM\/[A-Z0-9_]+|\/SAPSLL\/[A-Z0-9_]+|\/SAPAPO\/[A-Z0-9_]+|\/SCDL\/[A-Z0-9_]+|\b[A-Z]{2,4}[0-9]{2,3}[A-Z]?\b|\bSMQ[1-3]\b|\bbgRFC\b)/i);
    if (tcodeMatch) {
      return {
        type: 'SAP_TRANSACTION_VALIDATION',
        tcode: tcodeMatch[0].toUpperCase(),
        confidence: 0.95
      };
    }

    if (/config|img|customiz|spro|maintain/i.test(text)) {
      return { type: 'SAP_CONFIGURATION_PROCEDURE', confidence: 0.9 };
    }
    if (/table|field|transparent table|mara|marc|marm|matdoc|acdoca|\/scwm\//i.test(text)) {
      return { type: 'SAP_TABLE_FIELD', confidence: 0.85 };
    }
    if (/queue|smq1|smq2|bgrfc|qrfc|luw|sysfail|stop|retry/i.test(text)) {
      return { type: 'SAP_INTEGRATION_TRIAGE', confidence: 0.95 };
    }
    if (/pmr|staging|production supply|psa|control cycle|synchronous goods/i.test(text)) {
      return { type: 'SAP_EWM_PP_INTEGRATION', confidence: 0.9 };
    }
    if (/error|dump|st22|short dump|fail|slg1|sm21/i.test(text)) {
      return { type: 'SAP_TROUBLESHOOTING', confidence: 0.9 };
    }
    if (/note|kba|oss/i.test(text)) {
      return { type: 'SAP_NOTE_REFERENCE', confidence: 0.9 };
    }
    if (/s\/4hana|ecc|release|embedded|decentral/i.test(text)) {
      return { type: 'SAP_RELEASE_SPECIFIC', confidence: 0.85 };
    }

    return { type: 'GENERAL_SAP_CONCEPT', confidence: 0.8 };
  }

  static generateTargetedQueries(userQuery) {
    const classification = this.classifyRequest(userQuery);
    const queries = [];
    const cleanQuery = (userQuery || '').replace(/[?!.]+/g, ' ').replace(/\s+/g, ' ').trim();

    if (classification.type === 'SAP_EWM_STORAGE_BIN_LIMITS') {
      queries.push('SAP EWM Define Storage Type mixed storage rules');
      queries.push('SAP EWM storage bin sections pallet storage capacity');
    } else if (classification.type === 'SAP_TRANSACTION_VALIDATION') {
      const tcode = classification.tcode;
      queries.push(`"${tcode}" SAP S/4HANA Help Portal`);
      if (/slotting|putaway|indicator/i.test(userQuery)) {
        queries.push(`SAP EWM slotting /SCWM/SLOT putaway control indicator`);
      } else {
        queries.push(`${tcode} ${cleanQuery.slice(0, 80)}`);
      }
    } else if (classification.type === 'SAP_EWM_PP_INTEGRATION') {
      queries.push(`${cleanQuery.slice(0, 100)} SAP S/4HANA EWM`);
      queries.push('SAP EWM production supply control cycle PMR staging');
    } else if (classification.type === 'SAP_INTEGRATION_TRIAGE') {
      queries.push(`${cleanQuery.slice(0, 100)} qRFC bgRFC SAP S/4HANA`);
    } else {
      queries.push(`${cleanQuery.slice(0, 100)} SAP S/4HANA`);
    }

    return {
      classification,
      queries: queries.slice(0, 4)
    };
  }
}

// ── 2. Source Quality Ranker ──────────────────────────────────────────────────
class SourceQualityRanker {
  static rankSource(url, title = '') {
    if (!url) {
      return { tier: 'Tier 3 — General Reference', tierLevel: 3, isOfficial: false, confidence: 0.5 };
    }

    const lowerUrl = url.toLowerCase();
    if (
      lowerUrl.includes('help.sap.com') ||
      lowerUrl.includes('support.sap.com') ||
      lowerUrl.includes('me.sap.com') ||
      lowerUrl.includes('api.sap.com') ||
      lowerUrl.includes('learning.sap.com') ||
      lowerUrl.includes('service.sap.com')
    ) {
      return {
        tier: 'Tier 1 — Official SAP Source',
        tierLevel: 1,
        isOfficial: true,
        confidence: 0.98,
        domain: 'SAP Official'
      };
    }

    if (
      lowerUrl.includes('community.sap.com') ||
      lowerUrl.includes('answers.sap.com') ||
      lowerUrl.includes('blogs.sap.com') ||
      lowerUrl.includes('sap-press.com') ||
      lowerUrl.includes('github.com/sap')
    ) {
      return {
        tier: 'Tier 2 — Expert / Community Technical Source',
        tierLevel: 2,
        isOfficial: false,
        confidence: 0.85,
        domain: 'SAP Community'
      };
    }

    return {
      tier: 'Tier 3 — General Technical Reference',
      tierLevel: 3,
      isOfficial: false,
      confidence: 0.65,
      domain: 'Web Reference'
    };
  }
}

// ── 3. Verified SAP Transaction & Hallucination Guard Registry ────────────────
const KNOWN_HALLUCINATED_OBJECTS = new Map(HALLUCINATED_SAP_OBJECTS);

// Known message IDs and internal program prefixes (do NOT blindly whitelist T3xx tables)
const KNOWN_SAP_MESSAGE_OR_CLASS_PATTERNS = [
  /^\/SCWM\/(?:MD|L3|LC|CL_|IF_|EX_|SAPL|PUT_BIN_DET|WAVE|HUFUNCTIONS|RF_DE|WME|DELIVERY|PS_BASICS|PRODUCTION|R_|STOCK_IW)/i,
  /^\/SCDL\//i,
  /^\/SAPSLL\/(?:PLUGIN|CL_|IF_|SAPL|CORPAR|CORCTS|CUHD|CUID|CUPR|SPLBL|TLEGRG|CTSNUM|LCCHK|PNTBP)/i,
  /^\/SAPAPO\/(?:LOC|LOCMAP|MATKEY|MATLOC|MATLWH|MATLWHST|MATTXT|MATEXEC|MATPACK|MARM)/i
];

function makeTx(name, exactPurpose, component, releaseDependency = 'SAP S/4HANA') {
  return {
    name,
    exactPurpose,
    component,
    dataImpact: 'Verify authorization and impact in target tenant before execution',
    releaseDependency,
    readOnly: /(?:DISPLAY|MONITOR|LIST|LOG|CHECK|OVERVIEW|03$|MON$|PRDI$|PRDO$)/i.test(exactPurpose),
    verificationStatus: 'Verified Official'
  };
}

class TransactionValidator {
  static getKnownTransactions() {
    if (this._txCache) return this._txCache;
    const list = [
      // EWM Core & Master Data
      ['/SCWM/PRDI', 'Maintain Inbound Delivery in SAP EWM', 'SAP EWM - Delivery Processing'],
      ['/SCWM/PRDO', 'Maintain Outbound Delivery Order in SAP EWM', 'SAP EWM - Delivery Processing'],
      ['/SCWM/MON', 'Warehouse Management Monitor (stocks, tasks, waves, queues, resources)', 'SAP EWM - Monitoring'],
      ['/SCWM/MAT1', 'Maintain Warehouse Product Master (PACI, SRCI, storage & packaging data)', 'SAP EWM - Master Data'],
      ['/SCWM/PACKSPEC', 'Maintain Packaging Specifications', 'SAP EWM - Master Data'],
      ['/SCWM/STAGE', 'Production Staging Cockpit (calculate/trigger component staging for PMRs)', 'SAP EWM - Production Integration'],
      ['/SCWM/PMR', 'Display/Manage Production Material Requests', 'SAP EWM - Production Integration'],
      ['/SCWM/PSA', 'Define Production Supply Area (EWM)', 'SAP EWM - Production Integration'],
      ['/SCWM/PSA_CC', 'Maintain EWM Production Supply Control Cycles', 'SAP EWM - Production Integration'],
      ['/SCWM/LGNBP', 'Assignments: Warehouse Numbers / Business Partners (SCU, Custodian, Default PED)', 'SAP EWM - Master Data'],
      ['/SCWM/VTMAPPLANT', 'View: Assign Business Partners to Plant (EWM ERP Integration)', 'SAP EWM - Interfaces'],
      ['/SCWM/V_TMAPSTLO', 'View: Map Storage Locations from ERP System to EWM', 'SAP EWM - Interfaces'],
      ['/SCWM/POST', 'Execute Posting Change (e.g. B2 Blocked to F2 Unrestricted stock type)', 'SAP EWM - Inventory'],
      ['/SCWM/ADPROD', 'Create Warehouse Task for Product (Ad-hoc Product Movement)', 'SAP EWM - Internal Movements'],
      ['/SCWM/ADHU', 'Create Warehouse Task for Handling Unit (Ad-hoc HU Movement)', 'SAP EWM - Internal Movements'],
      ['/SCWM/WAVE', 'Maintain and Release Waves', 'SAP EWM - Wave Management'],
      ['/SCWM/WAVETMP', 'Maintain Wave Templates', 'SAP EWM - Wave Management'],
      ['/SCWM/CANCPICK', 'Cancel Picking for Outbound Delivery Order', 'SAP EWM - Outbound'],
      ['/SCWM/RFUI', 'Log On to RF Environment (Mobile RF Terminal UI)', 'SAP EWM - RF Framework'],
      ['/SCWM/PACK', 'Packing Station Work Center', 'SAP EWM - Packing'],
      ['/SCWM/LS01', 'Create Storage Bin', 'SAP EWM - Master Data'],
      ['/SCWM/LS01N', 'Create Storage Bin (Enjoy)', 'SAP EWM - Master Data'],
      ['/SCWM/LS02', 'Change Storage Bin', 'SAP EWM - Master Data'],
      ['/SCWM/LS03', 'Display Storage Bin', 'SAP EWM - Master Data'],
      ['/SCWM/LS10', 'Generate Storage Bins Automatically from Templates', 'SAP EWM - Master Data'],
      ['/SCWM/BINMAT', 'Maintain Fixed Storage Bins', 'SAP EWM - Master Data'],
      ['/SCWM/SLOT', 'Slotting Execution (calculate PACI, SRCI, storage section)', 'SAP EWM - Slotting'],
      ['/SCWM/SLOTEVAL', 'Evaluate Slotting Results', 'SAP EWM - Slotting'],
      ['/SCWM/ISU', 'Initial Stock Data Upload and Processing (NOT slotting)', 'SAP EWM - Migration/Inventory'],
      ['/SCWM/DOCC', 'Delivery Processing Document Category Maintenance (NOT storage type customizing)', 'SAP EWM - Customizing'],
      ['/SCWM/DECON', 'Deconsolidation Work Center', 'SAP EWM - Inbound'],
      ['/SCWM/PI_CREATE', 'Create Physical Inventory Document', 'SAP EWM - Physical Inventory'],
      ['/SCWM/PI_PROCESS', 'Process Physical Inventory Document', 'SAP EWM - Physical Inventory'],
      ['/SCWM/PI_USER', 'Assign User to Tolerance Group for Physical Inventory Clearing', 'SAP EWM - Physical Inventory'],
      ['/SCWM/DIFF_ANALYZER', 'Difference Analyzer (reconcile EWM inventory differences to ERP)', 'SAP EWM - Physical Inventory'],
      ['/SCWM/TU', 'Process Transportation Units', 'SAP EWM - Shipping & Receiving'],
      ['/SCWM/DOOR', 'Maintain Door Assignment', 'SAP EWM - Shipping & Receiving'],
      ['/SCWM/LOAD', 'Load Handling Units / Transportation Units', 'SAP EWM - Shipping & Receiving'],
      ['/SCWM/UNLOAD', 'Unload Handling Units / Transportation Units', 'SAP EWM - Shipping & Receiving'],
      ['/SCWM/RSRC', 'Maintain Resources', 'SAP EWM - Resource Management'],
      ['/SCWM/TWORKST', 'Maintain Work Center Master Data', 'SAP EWM - Master Data'],
      ['/SCWM/ACTLOG', 'Activate Application Log in EWM', 'SAP EWM - Logging'],
      ['/SCWM/TO_DISP', 'Display Warehouse Tasks / Confirm Warehouse Order', 'SAP EWM - Warehouse Execution'],
      ['/SCWM/TODIR', 'Create Warehouse Task Directly', 'SAP EWM - Warehouse Execution'],
      ['/SCWM/QINSP', 'Quality Inspection and Count Work Center', 'SAP EWM - Quality Management'],
      ['/SCWM/QRSETUP', 'Inspection Rule Maintenance (EWM-QM)', 'SAP EWM - Quality Management'],
      ['/SCWM/ERP_STOCKCHECK', 'Stock Comparison ERP vs EWM', 'SAP EWM - Reconciliation'],
      ['/SCWM/GR', 'Goods Receipt Preparation / Production GR', 'SAP EWM - Goods Receipt'],
      ['/SCWM/GRPI', 'Goods Receipt for Production', 'SAP EWM - Production Integration'],
      ['/SCWM/IM_ST', 'Posting Change / Internal Stock Transfer', 'SAP EWM - Inventory'],
      ['/SCWM/WM_SEL', 'Warehouse Monitor Selection', 'SAP EWM - Monitoring'],
      ['/SCWM/TPOSC', 'POSC Customizing View', 'SAP EWM - Cross-Process'],
      ['/SCWM/PRPPF', 'Maintain / Check EWM PPF Action Settings', 'SAP EWM - PPF'],
      ['/SCMB/SCUMAIN', 'Maintain Supply Chain Unit (SCU)', 'SAP SCM Basis'],
      ['SPPFCADM', 'PPF Administration (Action Profiles & Conditions)', 'SAP Basis / PPF'],
      ['SPPFP', 'Process / Check Pending PPF Actions (RSPPFPROCESS)', 'SAP Basis / PPF'],
      ['OPD', 'Output Parameter Determination (S/4HANA BRF+ Output)', 'SAP S/4HANA Output'],
      ['BRFPLUS', 'Business Rule Framework Plus Workbench', 'SAP S/4HANA'],
      ['SM36', 'Define / Schedule Background Job', 'SAP Basis'],
      ['SA38', 'ABAP Reporting Execution', 'SAP Basis'],
      ['RZ12', 'Maintain RFC Server Group Assignment', 'SAP Basis'],
      ['SWI1', 'Selection Report for Workflow Work Items', 'SAP Workflow'],
      ['SWE2', 'Display/Change Workflow Event Type Linkages', 'SAP Workflow'],
      ['SWDD', 'Workflow Builder', 'SAP Workflow'],
      ['/PSCT6', 'Maintain Packaging Specification Condition Records', 'SAP EWM - Packing'],
      // PP / PP-PI / PP-DS / Kanban
      ['CO01', 'Create Production Order', 'SAP PP'],
      ['CO02', 'Change Production Order', 'SAP PP'],
      ['CO03', 'Display Production Order', 'SAP PP'],
      ['CO09', 'Availability Overview (ATP Check)', 'SAP PP / SD'],
      ['CO11N', 'Single Screen Entry of Time Ticket Confirmations', 'SAP PP'],
      ['CO15', 'Enter Production Order Confirmation (Order Header)', 'SAP PP'],
      ['CO40', 'Convert Planned Order to Production Order', 'SAP PP'],
      ['CO41', 'Collective Conversion of Planned Orders', 'SAP PP'],
      ['COGI', 'Postprocessing of Faulty Goods Movements (Automatic)', 'SAP PP'],
      ['COHV', 'Mass Processing for Production Orders', 'SAP PP'],
      ['CO88', 'Actual Settlement: Production/Process Orders (Collective)', 'SAP CO-PC / PP'],
      ['KO88', 'Actual Settlement: Individual Order', 'SAP CO-PC'],
      ['COR1', 'Create Process Order', 'SAP PP-PI'],
      ['COR2', 'Change Process Order', 'SAP PP-PI'],
      ['COR3', 'Display Process Order', 'SAP PP-PI'],
      ['COR6N', 'Single Screen Entry of Process Order Confirmations', 'SAP PP-PI'],
      ['CR01', 'Create Work Center', 'SAP PP'],
      ['CR02', 'Change Work Center', 'SAP PP'],
      ['CR03', 'Display Work Center', 'SAP PP'],
      ['CS01', 'Create Material BOM', 'SAP PP'],
      ['CS02', 'Change Material BOM', 'SAP PP'],
      ['CS03', 'Display Material BOM', 'SAP PP'],
      ['CA01', 'Create Routing', 'SAP PP'],
      ['CA02', 'Change Routing', 'SAP PP'],
      ['CA03', 'Display Routing', 'SAP PP'],
      ['C223', 'Maintain Production Versions', 'SAP PP'],
      ['MD01', 'MRP Run (Classic Total Planning)', 'SAP PP'],
      ['MD01N', 'MRP Live (HANA-optimized Planning Run)', 'SAP PP (S/4HANA)'],
      ['MD02', 'Single-Item, Multi-Level MRP', 'SAP PP'],
      ['MD03', 'Single-Item, Single-Level MRP', 'SAP PP'],
      ['MD04', 'Display Stock/Requirements List', 'SAP PP'],
      ['MD05', 'Individual Display of MRP List', 'SAP PP'],
      ['MD06', 'Collective Display of MRP Lists', 'SAP PP'],
      ['MD61', 'Create Planned Independent Requirements (PIR)', 'SAP PP'],
      ['MDBT', 'MRP Background Job Execution', 'SAP PP'],
      ['MFBF', 'Backflushing in Repetitive Manufacturing', 'SAP PP-REM'],
      ['MF60', 'Material Staging for Production (Pull List)', 'SAP PP'],
      ['LPK1', 'Create Control Cycle for WM / IM Production Supply (Classic ERP)', 'SAP LE-WM / PP'],
      ['LPK2', 'Change Control Cycle for WM / IM Production Supply', 'SAP LE-WM / PP'],
      ['PK01', 'Create Kanban Control Cycle', 'SAP PP-KAB'],
      ['PK05', 'Maintain Production Supply Area (ERP)', 'SAP PP-KAB'],
      ['PK13N', 'Kanban Board: Demand Source View', 'SAP PP-KAB'],
      ['OM0F', 'Convert Planning File Entries (MDVM to DBVM for MRP Live)', 'SAP PP (S/4HANA)'],
      ['OPK4', 'Parameters for Order Confirmation', 'SAP PP Customizing'],
      ['OPKP', 'Maintain Production Scheduling Profile', 'SAP PP Customizing'],
      ['OPJH', 'Order Types for Production Orders', 'SAP PP Customizing'],
      ['OPL8', 'Order Type-Dependent Parameters', 'SAP PP Customizing'],
      ['OPJK', 'Order Control / Material Availability Check', 'SAP PP Customizing'],
      ['OPU3', 'Scheduling Parameters for Production Orders', 'SAP PP Customizing'],
      ['OPU5', 'Scheduling Parameters for Planned Orders', 'SAP PP Customizing'],
      ['OPPR', 'MRP Groups per Plant', 'SAP PP Customizing'],
      ['OMI4', 'Define Lot-Sizing Procedures', 'SAP PP Customizing'],
      ['OMDU', 'Define Planning Horizon', 'SAP PP Customizing'],
      ['MD_MRP_FORCE_CLASSIC', 'Check/Force Classic MRP Fallback in S/4HANA', 'SAP PP (S/4HANA)'],
      ['CK11N', 'Create Material Cost Estimate with Quantity Structure', 'SAP CO-PC'],
      ['CK24', 'Price Update (Mark and Release Standard Cost)', 'SAP CO-PC'],
      ['KKBC_ORD', 'Analyze Production/Process Order Actual vs Target Costs', 'SAP CO-PC'],
      ['KP26', 'Change Activity Type/Price Planning', 'SAP CO-OM'],
      ['OPU7', 'Capacity Availability Check Parameters', 'SAP PP Customizing'],
      ['NACE', 'Condition Record Maintenance for Output Determination (Classic)', 'SAP SD/MM Output'],
      ['/SAPAPO/CDPS0', 'Detailed Scheduling Planning Board (PP/DS)', 'SAP S/4HANA PP/DS'],
      ['/SAPAPO/RRP3', 'Product View (PP/DS)', 'SAP S/4HANA PP/DS'],
      // MM / IM / QM / SD / FI / GTS / Retail / Basis
      ['MM01', 'Create Material Master', 'SAP MM'],
      ['MM02', 'Change Material Master', 'SAP MM'],
      ['MM03', 'Display Material Master', 'SAP MM'],
      ['MM41', 'Create Article Master (IS-Retail)', 'SAP IS-Retail'],
      ['MM42', 'Change Article Master (IS-Retail)', 'SAP IS-Retail'],
      ['MMBE', 'Stock Overview', 'SAP MM-IM'],
      ['MB51', 'Material Document List', 'SAP MM-IM'],
      ['MB52', 'List of Warehouse Stocks on Hand', 'SAP MM-IM'],
      ['MIGO', 'Goods Movement (GR, GI, Transfer Posting)', 'SAP MM-IM'],
      ['MIRO', 'Enter Incoming Invoice', 'SAP MM-IV'],
      ['ME21N', 'Create Purchase Order', 'SAP MM-PUR'],
      ['ME22N', 'Change Purchase Order', 'SAP MM-PUR'],
      ['ME23N', 'Display Purchase Order', 'SAP MM-PUR'],
      ['OBYC', 'Configure Automatic Account Determination (MM-FI)', 'SAP MM / FI'],
      ['MMPV', 'Close Periods (Material Master)', 'SAP MM'],
      ['MMRV', 'Allow Posting to Previous Period', 'SAP MM'],
      ['OMS2', 'Maintain Material Types', 'SAP MM Customizing'],
      ['VA01', 'Create Sales Order', 'SAP SD'],
      ['VA02', 'Change Sales Order', 'SAP SD'],
      ['VA03', 'Display Sales Order', 'SAP SD'],
      ['VL01N', 'Create Outbound Delivery with Order Reference', 'SAP LE-SHP'],
      ['VL02N', 'Change Outbound Delivery (Picking, Packing, PGI)', 'SAP LE-SHP'],
      ['VL03N', 'Display Outbound Delivery', 'SAP LE-SHP'],
      ['VL31N', 'Create Inbound Delivery', 'SAP LE-SHP'],
      ['VL32N', 'Change Inbound Delivery', 'SAP LE-SHP'],
      ['VF01', 'Create Billing Document', 'SAP SD-BIL'],
      ['VF02', 'Change Billing Document', 'SAP SD-BIL'],
      ['VF04', 'Maintain Billing Due List', 'SAP SD-BIL'],
      ['VOV6', 'Maintain Schedule Line Categories', 'SAP SD Customizing'],
      ['VOV8', 'Maintain Sales Document Types', 'SAP SD Customizing'],
      ['OVZ9', 'Control Availability Check (Scope of Check)', 'SAP SD / PP Customizing'],
      ['OVKK', 'Pricing Procedure Determination', 'SAP SD Customizing'],
      ['OVL2', 'Shipping Point Determination', 'SAP LE-SHP Customizing'],
      ['VKOA', 'Revenue Account Determination', 'SAP SD / FI Customizing'],
      ['QA01', 'Create Inspection Lot', 'SAP QM'],
      ['QA02', 'Change Inspection Lot', 'SAP QM'],
      ['QA03', 'Display Inspection Lot', 'SAP QM'],
      ['QA11', 'Record Usage Decision', 'SAP QM'],
      ['QA32', 'Inspection Lot Selection / Change Data', 'SAP QM'],
      ['BP', 'Maintain Business Partner (Customer/Vendor/PED in S/4HANA)', 'SAP S/4HANA Master Data'],
      ['CVI_PRECHK', 'CVI Pre-Check for S/4HANA Migration', 'SAP S/4HANA CVI'],
      ['MDS_LOAD_COCKPIT', 'Synchronization Cockpit (CVI Load)', 'SAP S/4HANA CVI'],
      ['SPRO', 'Customizing - Edit Project (IMG)', 'SAP Basis'],
      ['SE11', 'ABAP Dictionary Maintenance', 'SAP Basis'],
      ['SE16', 'Data Browser', 'SAP Basis'],
      ['SE16N', 'General Table Display', 'SAP Basis'],
      ['SE38', 'ABAP Editor', 'SAP Basis'],
      ['SE80', 'Object Navigator', 'SAP Basis'],
      ['SE93', 'Maintain Transaction Codes', 'SAP Basis'],
      ['SM30', 'Call View Maintenance', 'SAP Basis'],
      ['SM12', 'Display and Delete Locks (Enqueue Monitor)', 'SAP Basis'],
      ['SM13', 'Administrate Update Records', 'SAP Basis'],
      ['SM21', 'Online System Log Analysis', 'SAP Basis'],
      ['SM37', 'Overview of Job Selection', 'SAP Basis'],
      ['SM58', 'Asynchronous RFC Error Log', 'SAP Basis'],
      ['SM59', 'RFC Destinations (Display/Maintain)', 'SAP Basis'],
      ['SMQ1', 'qRFC Monitor (Outbound Queue)', 'SAP Basis'],
      ['SMQ2', 'qRFC Monitor (Inbound Queue)', 'SAP Basis'],
      ['SMQ3', 'qRFC Monitor (Saved Inbound Queue)', 'SAP Basis'],
      ['SMQR', 'qRFC Monitor (QIN Scheduler Registration)', 'SAP Basis'],
      ['SMQS', 'qRFC Monitor (QOUT Scheduler Registration)', 'SAP Basis'],
      ['SBGRFCMON', 'bgRFC Monitor', 'SAP Basis'],
      ['SBGRFPCUST', 'bgRFC Configuration', 'SAP Basis'],
      ['SLG1', 'Analyze Application Log', 'SAP Basis'],
      ['ST22', 'ABAP Dump Analysis', 'SAP Basis'],
      ['ST05', 'Performance Trace', 'SAP Basis'],
      ['BD87', 'Status Monitor for ALE Messages (IDoc Reprocessing)', 'SAP Basis / ALE'],
      ['BD97', 'Assign RFC Destinations to Logical Systems', 'SAP Basis / ALE'],
      ['WE02', 'Display IDoc', 'SAP Basis / ALE'],
      ['WE05', 'IDoc Lists', 'SAP Basis / ALE'],
      ['WE19', 'Test Tool for IDoc Processing', 'SAP Basis / ALE'],
      ['/AIF/ERR', 'AIF Monitoring and Error Handling', 'SAP AIF'],
      ['OB52', 'Posting Periods (Accounting)', 'SAP FI'],
      ['FB03', 'Display Document (Accounting)', 'SAP FI'],
      ['F-28', 'Post Incoming Payments', 'SAP FI-AR'],
      ['/SAPSLL/SPL_CHCK', 'Sanctioned Party List Screening Check', 'SAP GTS'],
      ['/SAPSLL/BL_DOCS', 'Display Blocked Documents (GTS)', 'SAP GTS'],
      ['/SAPSLL/CUHD_BL_VIE', 'Blocked Customs Declarations', 'SAP GTS'],
      ['/SAPSLL/DS_LOG_SHOW', 'Display Legal Control / SPL Audit Log', 'SAP GTS'],
      ['WB01', 'Create Plant / Site (IS-Retail)', 'SAP IS-Retail'],
      ['WA01', 'Create Allocation Table', 'SAP IS-Retail'],
      ['WRP1', 'Replenishment Planning', 'SAP IS-Retail'],
      ['VKP5', 'Create Price Calculation', 'SAP IS-Retail']
    ];

    const map = {};
    for (const [code, purpose, comp] of list) {
      map[code] = makeTx(code, purpose, comp);
    }

    // Preserve special verification notes for commonly confused transactions
    map['/SCWM/ISU'].isSlotting = false;
    map['/SCWM/ISU'].correctSlottingTcode = '/SCWM/SLOT (Slotting Execution) or /SCWM/SLOTEVAL (Evaluate Slotting)';
    map['/SCWM/ISU'].updatesPutawayControlIndicator = false;
    map['/SCWM/ISU'].correctPutawayIndicatorMaintenance = 'Maintained directly in Product Master (/SCWM/MAT1) or determined dynamically via Slotting (/SCWM/SLOT).';
    map['/SCWM/DOCC'].isStorageTypeCustomizing = false;
    map['/SCWM/DOCC'].correctCustomizingPath = 'SPRO -> SCM Extended Warehouse Management -> Extended Warehouse Management -> Master Data -> Define Storage Type';
    map['/SCWM/DOCC'].verificationStatus = 'Verified Official (Not for Storage Type Customizing)';

    this._txCache = map;
    return map;
  }

  static validateTransaction(tcode) {
    if (!tcode) return null;
    const upper = tcode.trim().toUpperCase().replace(/^\/N(?=\/|[A-Z])/, '');
    if (KNOWN_HALLUCINATED_OBJECTS.has(upper)) {
      return {
        name: upper,
        exactPurpose: KNOWN_HALLUCINATED_OBJECTS.get(upper),
        component: 'INVALID / HALLUCINATED IDENTIFIER',
        dataImpact: 'DO NOT USE — does not exist in standard SAP',
        releaseDependency: 'N/A',
        readOnly: true,
        verificationStatus: 'BLOCKED (Known Hallucination)'
      };
    }
    const known = this.getKnownTransactions()[upper];
    if (known) return known;

    if (VERIFIED_SAP_TABLES.has(upper)) {
      const tbl = VERIFIED_SAP_TABLES.get(upper);
      return makeTx(upper, `Verified SAP Table/View (${tbl.area}): ${tbl.desc}`, tbl.area);
    }

    return {
      name: upper,
      exactPurpose: 'Transaction purpose must be verified in SE93 or official SAP Help for target release.',
      component: 'SAP Enterprise System',
      dataImpact: 'Requires verification in target system before execution',
      releaseDependency: 'Check SAP Release applicability',
      readOnly: false,
      verificationStatus: 'Unverified / Needs SE93 Check'
    };
  }

  static isKnownMessageOrClass(token) {
    return KNOWN_SAP_MESSAGE_OR_CLASS_PATTERNS.some(rx => rx.test(token));
  }
}

// ── 4. In-Memory & Persisted Search Cache ─────────────────────────────────────
class SearchCache {
  constructor(maxEntries = 500) {
    this.cache = new Map();
    this.ttlMs = 24 * 60 * 60 * 1000;
    this.maxEntries = maxEntries;
    this.stats = { hits: 0, misses: 0, totalCached: 0 };
  }

  normalizeKey(query) {
    return (query || '')
      .toLowerCase()
      .replace(/[^a-z0-9/]/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  get(query) {
    const key = this.normalizeKey(query);
    const entry = this.cache.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }
    this.stats.hits++;
    return entry.data;
  }

  set(query, data) {
    const key = this.normalizeKey(query);
    if (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) this.cache.delete(oldestKey);
    }
    this.cache.set(key, {
      data,
      cachedAt: Date.now(),
      expiresAt: Date.now() + this.ttlMs
    });
    this.stats.totalCached = this.cache.size;
  }

  getStats() {
    return {
      ...this.stats,
      activeEntries: this.cache.size
    };
  }
}

// ── 5. Live Official SAP Help Portal Retriever ───────────────────────────────
const sapHelpCache = new SearchCache(400);

function decodeHtmlEntities(str = '') {
  return str
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&hellip;/gi, '...')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'a', 'an',
  'how', 'do', 'i', 'we', 'what', 'why', 'when', 'where', 'which', 'with', 'from', 'by', 'as',
  'this', 'that', 'it', 'be', 'can', 'should', 'fix', 'resolve', 'explain', 'compare', 'difference',
  'between', 'versus', 'vs', 'give', 'me', 'exact', 'resolution', 'bullshit', 'dont', 'please',
  'tell', 'about', 'sap', 'system', 'error', 'issue', 'question', 'working', 'not', 'does', 'my',
  'table', 'tables', 'name', 'names', 'tcode', 'tcodes', 'transaction', 'standard', 'check', 'inside',
  'values', 'screenshot', 'attached', 'inspect', 'provide', 'diagnostics', 'nexus', 'able', 'answer',
  'correct', 'right', 'then', 'see', 'these', 'all', 's4'
]);

function buildSapHelpQuery(rawQuery) {
  const q = (rawQuery || '').trim();
  const specialTokens = q.match(/(?:\/SCWM\/[A-Z0-9_]+|\/SAPSLL\/[A-Z0-9_]+|\/SAPAPO\/[A-Z0-9_]+|\/SCDL\/[A-Z0-9_]+|\b[A-Z]{2,4}\d{2,3}[A-Z]?\b|\bSMQ[1-3]\b|\bOBYC\b|\bACDOCA\b|\bMATDOC\b|\bCOGI\b|\bMIGO\b|\bMIRO\b|\bSPRO\b|\bPPF\b|\bSPPFP\b|\bSPPFCADM\b)/gi) || [];
  const words = q
    .replace(/[^a-zA-Z0-9/_\-\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !STOP_WORDS.has(w.toLowerCase()));

  const uniqueTokens = [];
  const seen = new Set();
  for (const t of [...specialTokens, ...words]) {
    const key = t.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTokens.push(t);
    }
    if (uniqueTokens.length >= 6) break;
  }

  // Ensure EWM or S/4HANA domain qualifier when topic is warehouse/automation
  const qLower = q.toLowerCase();
  if ((/ewm|\/scwm\/|storage section|storage type|storage bin|putaway|warehouse/i.test(qLower)) && !seen.has('ewm')) {
    uniqueTokens.push('EWM');
  } else if (/automation|ppf|output|job/i.test(qLower) && !seen.has('s/4hana')) {
    uniqueTokens.push('S/4HANA');
  }

  return uniqueTokens.join(' ').trim() || q.slice(0, 100);
}

class LiveSapHelpRetriever {
  static async _fetchHelpElasticsearch(searchQuery, timeoutMs = 3500) {
    const apiUrl = `https://help.sap.com/http.svc/elasticsearch?q=${encodeURIComponent(searchQuery)}&language=en-US&state=PRODUCTION&area=content&start=0&rows=10`;
    const resp = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Nexus-SAP-Copilot/2.0'
      },
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!resp.ok) return [];
    const json = await resp.json();
    return Array.isArray(json?.data?.results) ? json.data.results : [];
  }

  static async search(userQuery, options = {}) {
    const { maxResults = 3, timeoutMs = 3500 } = options;
    const searchQuery = buildSapHelpQuery(userQuery);
    if (!searchQuery || searchQuery.length < 3) return [];

    const cached = sapHelpCache.get(searchQuery);
    if (cached) return cached.slice(0, maxResults);

    try {
      let rawResults = await this._fetchHelpElasticsearch(searchQuery, timeoutMs);
      // Fallback: if too specific (>3 tokens returned 0), broaden to first 3 core tokens
      if (rawResults.length === 0) {
        const tokens = searchQuery.split(/\s+/).filter(Boolean);
        if (tokens.length > 3) {
          rawResults = await this._fetchHelpElasticsearch(tokens.slice(0, 3).join(' '), timeoutMs);
        }
      }
      if (rawResults.length === 0) return [];

      const queryTokens = searchQuery.toLowerCase().split(/\s+/).filter(t => t.length > 2);

      const scored = rawResults.map(item => {
        const title = decodeHtmlEntities(item.title || '');
        const deliverable = decodeHtmlEntities(item.deliverableTitle || '');
        const snippet = decodeHtmlEntities(item.snippet || '');
        const productId = item.productId || '';
        const combinedLower = `${title} ${deliverable} ${snippet}`.toLowerCase();

        let score = 0;
        if (productId === 'SAP_S4HANA_ON-PREMISE') score += 45;
        else if (productId === 'SAP_S4HANA_CLOUD' || productId === 'SAP_S4HANA_CLOUD_BEST_PRACTICES') score += 35;
        else if (productId === 'SUPPORT_CONTENT') score += 32;
        else if (productId === 'SAP_S4HANA_BEST_PRACTICES') score += 30;
        else if (productId.includes('S4HANA') || productId.includes('EWM') || productId.includes('EXTENDED_WAREHOUSE')) score += 25;
        else if (productId === 'SAP_ERP') score += 10;

        // Strongly penalize off-topic BI / AS Java / Recycle Bin / Localization / SDK noise
        if (/publicsector|brazil|healthcare|banking|insurance|febraban/i.test(`${item.url || ''} ${combinedLower}`) && !/public|brazil|health|bank|insur/i.test(searchQuery)) {
          score -= 120;
        }
        const isBiOrJavaNoise = /as java|business intelligence platform|cmc help|recycle bin|jsttsg|boe-bi|crystal reports/i.test(`${title} ${deliverable} ${productId}`);
        if (isBiOrJavaNoise && !/\b(?:bi|business intelligence|java|cmc|crystal)\b/i.test(userQuery)) {
          score -= 150;
        }
        const isSdkRefDoc = /android-sdk|ios-sdk|sap-btp-sdk|mobile-sdk|cloud-sdk|openui5|ui5-sdk|javadoc/i.test(`${item.url || ''} ${deliverable} ${productId}`) ||
          /^source code$/i.test(title.trim());
        if (isSdkRefDoc && !/\b(?:android|ios|mobile|sdk|btp sdk|ui5|fiori elements)\b/i.test(searchQuery)) {
          score -= 120;
        }
        if (/extended warehouse management|ewm|production|manufacturing|logistics|materials management|sales|transportation|global trade|post processing framework|ppf/i.test(`${title} ${deliverable}`)) {
          score += 18;
        }

        let tokenHits = 0;
        for (const tok of queryTokens) {
          if (title.toLowerCase().includes(tok)) {
            score += 20;
            tokenHits++;
          } else if (combinedLower.includes(tok)) {
            score += 8;
            tokenHits++;
          }
        }

        const fullUrl = item.url?.startsWith('http')
          ? item.url
          : `https://help.sap.com${item.url || ''}`;

        return {
          item,
          score,
          tokenHits,
          title,
          deliverable,
          snippet,
          fullUrl
        };
      })
      .filter(r => r.tokenHits > 0 && r.score > 15 && r.fullUrl.startsWith('https://help.sap.com'))
      .sort((a, b) => b.score - a.score);

      const mapped = [];
      const seenUrls = new Set();
      const seenTitles = new Set();
      for (const r of scored) {
        const titleKey = `${r.title}::${r.deliverable}`.toLowerCase();
        if (seenUrls.has(r.fullUrl) || seenTitles.has(titleKey)) continue;
        seenUrls.add(r.fullUrl);
        seenTitles.add(titleKey);
        const idx = mapped.length + 1;
        mapped.push({
          citationId: `HELP-${idx}`,
          id: `SAP-HELP-LIVE-${r.item.loio || idx}`,
          title: `${r.title}${r.deliverable ? ` (${r.deliverable})` : ''}`,
          tier: 'Tier 1 — Official SAP Help Portal',
          product: r.item.product || r.deliverable || 'SAP S/4HANA',
          release: r.item.version ? `Version ${r.item.version}` : 'SAP Help Production',
          url: r.fullUrl,
          status: 'Verified live SAP Help Portal retrieval',
          isOfficial: true,
          confidence: 0.95,
          excerpt: r.snippet.slice(0, 420),
          readStatus: true,
          timestamp: new Date().toISOString()
        });
        if (mapped.length >= maxResults) break;
      }

      sapHelpCache.set(searchQuery, mapped);
      return mapped;
    } catch (err) {
      return [];
    }
  }
}

// ── 6. Correction Manager ─────────────────────────────────────────────────────
class CorrectionManager {
  static checkAndGenerateCorrection(userQuery) {
    const text = (userQuery || '').toLowerCase();

    if (text.includes('/scwm/isu') && (text.includes('slot') || text.includes('putaway') || text.includes('indicator') || text.includes('run'))) {
      return {
        hasCorrection: true,
        type: 'ISU_SLOTTING_MISCONCEPTION',
        notice: `> ⚠️ **Verification Notice & Correction:** \`/SCWM/ISU\` is an SAP EWM transaction for **Initial Stock Data Upload and Processing** (used for migrating and validating physical warehouse balances from legacy systems). It is **NOT** a slotting transaction and does not calculate Putaway Control Indicators. In SAP EWM, slotting is performed via transaction \`/SCWM/SLOT\` (Slotting Execution), while the Putaway Control Indicator is maintained in the EWM Product Master (\`/SCWM/MAT1\`) or determined via slotting condition technique.`
      };
    }

    if (
      (text.includes('maximum number of quants') || text.includes('maximum number of hus') || text.includes('/scwm/docc') || (text.includes('max quants') && text.includes('storage type'))) ||
      (text.includes('3 different skus') && text.includes('5 hus') && text.includes('define storage type')) ||
      (text.includes('mixed storage = enabled') && text.includes('maximum number'))
    ) {
      return {
        hasCorrection: true,
        type: 'STORAGE_BIN_LIMITS_OVERSTATEMENT',
        notice: `> ⚠️ **Verification Notice & Correction:** A universal 'Maximum Number of Quants' or 'Maximum Number of HUs' field does not exist in every storage-type definition. Enforcement depends on the storage strategy, HU management, storage-bin sections, capacity-check method, SAP release, and potentially a custom validation/BAdI.`
      };
    }

    return { hasCorrection: false, notice: null };
  }
}

const globalSearchCache = new SearchCache();

module.exports = {
  SearchQueryPlanner,
  SourceQualityRanker,
  TransactionValidator,
  SearchCache,
  searchCache: globalSearchCache,
  LiveSapHelpRetriever,
  KNOWN_HALLUCINATED_OBJECTS,
  CorrectionManager
};
