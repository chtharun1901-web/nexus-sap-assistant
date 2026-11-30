/**
 * VerifiedSapObjectRegistry.js
 *
 * Authoritative registry of verified SAP S/4HANA, EWM (/SCWM/*, /SAPAPO/*, /SCDL/*),
 * PPF/Automation, and Core Logistics database tables, views, and known LLM hallucination traps.
 *
 * Prevents:
 *  - Hallucinated EWM tables like /SCWM/T302A, /SCWM/T302S, /SCWM/T334B, /SCWM/T334T, /SCWM/T334U
 *  - Wrong product master namespaces like /SCWM/MATLWH or /SCWM/MARC (real DB: /SAPAPO/MATLWH, /SAPAPO/MATKEY)
 *  - False "[Verify in SE93]" warnings on genuine SAP database tables/views
 *  - Multi-turn reinforcement when an earlier turn contained a corrected/hallucinated object
 */

const VERIFIED_SAP_TABLES = new Map([
  // ── EWM Warehouse Structure & Customizing ──────────────────────────────────
  ['/SCWM/T300_MD', { desc: 'Warehouse Number Definition & Supply Chain Unit (SCUGUID) Mapping', view: '/SCWM/V_T300_MD', tcode: 'SPRO / SE16N', area: 'EWM Org' }],
  ['/SCWM/T301', { desc: 'Storage Types Definition (putaway/removal rules, capacity check)', view: '/SCWM/V_T301', tcode: 'SPRO / SE16N', area: 'EWM Layout' }],
  ['/SCWM/T301T', { desc: 'Storage Type Descriptions / Texts', view: '/SCWM/V_T301', tcode: 'SE16N', area: 'EWM Layout' }],
  ['/SCWM/T302', { desc: 'Storage Sections Definition (subdivisions within a storage type)', view: '/SCWM/V_T302', tcode: 'SPRO / SE16N', area: 'EWM Layout' }],
  ['/SCWM/T302T', { desc: 'Storage Section Descriptions / Texts', view: '/SCWM/V_T302', tcode: 'SE16N', area: 'EWM Layout' }],
  ['/SCWM/T303', { desc: 'Storage Bin Types Definition (physical sizing dimensions)', view: '/SCWM/V_T303', tcode: 'SPRO / SE16N', area: 'EWM Layout' }],
  ['/SCWM/T303T', { desc: 'Storage Bin Type Descriptions', view: '/SCWM/V_T303', tcode: 'SE16N', area: 'EWM Layout' }],
  ['/SCWM/T304', { desc: 'Storage Section Indicators', view: '/SCWM/V_T304', tcode: 'SPRO / SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T304T', { desc: 'Storage Section Indicator Descriptions', view: '/SCWM/V_T304', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T305Q', { desc: 'Putaway Control Indicators', view: '/SCWM/V_T305Q', tcode: 'SPRO / SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T305R', { desc: 'Stock Removal Control Indicators', view: '/SCWM/V_T305R', tcode: 'SPRO / SE16N', area: 'EWM Picking' }],
  ['/SCWM/TSECT_SQ', { desc: 'Storage Section Search Sequence (putaway section determination)', view: '/SCWM/V_TSECT_SQ', tcode: 'SM30 / SPRO / SE16N', area: 'EWM Putaway' }],
  ['/SCWM/V_TSECT_SQ', { desc: 'Maintenance View: Storage Section Search Sequence', view: '/SCWM/V_TSECT_SQ', tcode: 'SM30 / SPRO', area: 'EWM Putaway' }],
  ['/SCWM/TSECT_SQT', { desc: 'Storage Section Search Sequence Descriptions', view: '/SCWM/V_TSECT_SQ', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T334Q', { desc: 'Storage Type Search Determination: Putaway', view: 'SPRO', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T334QS', { desc: 'Storage Type Search Sequence Assignment: Putaway', view: 'SPRO', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T334QSD', { desc: 'Storage Type Search Sequence Definition: Putaway', view: 'SPRO', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T334QST', { desc: 'Storage Type Search Sequence Descriptions: Putaway', view: 'SPRO', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T334QA', { desc: 'Optimization of Access Strategy: Putaway Storage Type Determination', view: 'SPRO', tcode: 'SE16N', area: 'EWM Putaway' }],
  ['/SCWM/T334R', { desc: 'Storage Type Search Determination: Stock Removal', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334RS', { desc: 'Storage Type Search Sequence Assignment: Stock Removal', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334RSD', { desc: 'Storage Type Search Sequence Definition: Stock Removal', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334RST', { desc: 'Storage Type Search Sequence Descriptions: Stock Removal', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334RA', { desc: 'Optimization of Access Strategy: Stock Removal Storage Type Determination', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334RR', { desc: 'Stock Removal Rules', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334RRT', { desc: 'Stock Removal Rule Descriptions', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/T334E', { desc: 'Allowed Handling Unit (HU) Types per Storage Type', view: 'SPRO', tcode: 'SE16N', area: 'EWM HU' }],
  ['/SCWM/TSORT', { desc: 'Sort Rules / Field Sequencing for Stock Removal & Warehouse Tasks', view: 'SPRO', tcode: 'SE16N', area: 'EWM Picking' }],
  ['/SCWM/TMAPSTLO', { desc: 'Map Storage Locations from ERP System to EWM Availability Group', view: '/SCWM/V_TMAPSTLO', tcode: 'SM30 / SPRO', area: 'EWM Integration' }],
  ['/SCWM/V_TMAPSTLO', { desc: 'Maintenance View: ERP SLoc to EWM Warehouse Mapping', view: '/SCWM/V_TMAPSTLO', tcode: '/SCWM/V_TMAPSTLO', area: 'EWM Integration' }],
  ['/SCWM/TMAPPLANT', { desc: 'Map ERP Plant to Business Partner / Supply Chain Unit', view: '/SCWM/VTMAPPLANT', tcode: 'SM30', area: 'EWM Integration' }],
  ['/SCWM/V_T301', { desc: 'Maintenance View: Define Storage Types', view: '/SCWM/V_T301', tcode: 'SM30 / SPRO', area: 'EWM Layout' }],
  ['/SCWM/V_T302', { desc: 'Maintenance View: Define Storage Sections', view: '/SCWM/V_T302', tcode: 'SM30 / SPRO', area: 'EWM Layout' }],
  ['/SCWM/V_T300_MD', { desc: 'Maintenance View: Warehouse Number & SCU Mapping', view: '/SCWM/V_T300_MD', tcode: 'SM30 / SPRO', area: 'EWM Org' }],
  ['/SCWM/V_T304', { desc: 'Maintenance View: Define Storage Section Indicators', view: '/SCWM/V_T304', tcode: 'SM30 / SPRO', area: 'EWM Putaway' }],
  ['/SCWM/V_T334Q', { desc: 'Maintenance View: Determine Storage Type Search Sequence (Putaway)', view: '/SCWM/V_T334Q', tcode: 'SM30 / SPRO', area: 'EWM Putaway' }],
  ['/SCWM/V_T334QS', { desc: 'Maintenance View: Assign Storage Types to Search Sequence (Putaway)', view: '/SCWM/V_T334QS', tcode: 'SM30 / SPRO', area: 'EWM Putaway' }],
  ['/SCWM/V_T334R', { desc: 'Maintenance View: Determine Storage Type Search Sequence (Removal)', view: '/SCWM/V_T334R', tcode: 'SM30 / SPRO', area: 'EWM Picking' }],
  ['/SCWM/V_T334RS', { desc: 'Maintenance View: Assign Storage Types to Search Sequence (Removal)', view: '/SCWM/V_T334RS', tcode: 'SM30 / SPRO', area: 'EWM Picking' }],
  ['/SCWM/V_MATLWH', { desc: 'View: EWM Warehouse Product Master Attributes', view: '/SCWM/MAT1', tcode: 'SE11 / SE16N', area: 'EWM Product Master' }],

  // ── EWM Warehouse Product Master (SCM/APO Kernel Tables) ───────────────────
  ['/SAPAPO/MATKEY', { desc: 'Global Product Master Key Table (maps MATNR <-> MATID GUID)', view: '/SCWM/MAT1', tcode: 'SE11 / SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MATTXT', { desc: 'Global Product Master Descriptions', view: '/SCWM/MAT1', tcode: 'SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MATLWH', { desc: 'Warehouse Product Master Data (Warehouse Data tab of /SCWM/MAT1: PACI, SRCI, Section Ind — keyed by MATID + SCUGUID + ENTITLED)', view: '/SCWM/V_MATLWH', tcode: 'SE11 / SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MATLWHST', { desc: 'Storage-Type-Dependent Product Master Data (Storage Type tab of /SCWM/MAT1: fixed bins, min/max qty)', view: '/SCWM/MAT1', tcode: 'SE11 / SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MATEXEC', { desc: 'Product Master Warehouse Execution Attributes', view: '/SCWM/MAT1', tcode: 'SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MATLOC', { desc: 'Location Product Master (Supply Chain Unit Location Attributes)', view: '/SAPAPO/MAT1', tcode: 'SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MATPACK', { desc: 'Product Packaging Data (EAN/Dimensions/Weight)', view: '/SCWM/MAT1', tcode: 'SE16N', area: 'EWM Product Master' }],
  ['/SAPAPO/MARM', { desc: 'Product Units of Measure (APO/EWM)', view: '/SCWM/MAT1', tcode: 'SE16N', area: 'EWM Product Master' }],
  ['MLGN', { desc: 'Classic ECC LE-WM Material Data per Warehouse Number (NOT EWM; EWM uses /SAPAPO/MATLWH)', view: 'MM03', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],
  ['MLGT', { desc: 'Classic ECC LE-WM Material Data per Storage Type (NOT EWM; EWM uses /SAPAPO/MATLWHST)', view: 'MM03', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],

  // ── EWM Stock, Bins, HUs, WTs, WOs & Deliveries ────────────────────────────
  ['/SCWM/LAGP', { desc: 'Storage Bins Master Data (LGNUM, LGTYP, LGPLA, LGVER/Section)', view: '/SCWM/LS03', tcode: 'SE16N', area: 'EWM Bins' }],
  ['/SCWM/AQUA', { desc: 'Available Stock Quantity per Bin/Quant', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM Stock' }],
  ['/SCWM/QUAN', { desc: 'Quant Attributes (MATID, BATCHID, Owner, Entitled, Stock Type CAT)', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM Stock' }],
  ['/SCWM/ORDIM_O', { desc: 'Open Warehouse Tasks (TANUM, TAPOS, VLPLA Source, NLPLA Dest)', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM Execution' }],
  ['/SCWM/ORDIM_C', { desc: 'Confirmed Warehouse Tasks', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM Execution' }],
  ['/SCWM/ORDIM_L', { desc: 'Warehouse Task Log', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM Execution' }],
  ['/SCWM/WHO', { desc: 'Warehouse Orders Header (WHO, WOCR, RSRC, Status)', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM Execution' }],
  ['/SCWM/HUHDR', { desc: 'Handling Unit Header (HUIDENT, GUID_HU, LETYP)', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM HU' }],
  ['/SCWM/HUREF', { desc: 'Handling Unit Document References', view: '/SCWM/MON', tcode: 'SE16N', area: 'EWM HU' }],
  ['/SCWM/TU_DLV', { desc: 'Transportation Unit to Delivery Assignment', view: '/SCWM/TU', tcode: 'SE16N', area: 'EWM SR' }],
  ['/SCWM/WOCR', { desc: 'Warehouse Order Creation Rules (Config)', view: 'SPRO', tcode: 'SPRO / SE16N', area: 'EWM Config' }],
  ['/SCWM/PRPPF', { desc: 'Maintain / Check EWM PPF Action Settings for Warehouse Execution', view: '/SCWM/PRPPF', tcode: 'SE93 / SPRO', area: 'EWM PPF' }],
  ['/SCDL/DB_PROCH_I', { desc: 'EWM Inbound Delivery Header', view: '/SCWM/PRDI', tcode: 'SE16N', area: 'EWM Delivery' }],
  ['/SCDL/DB_PROCI_I', { desc: 'EWM Inbound Delivery Item', view: '/SCWM/PRDI', tcode: 'SE16N', area: 'EWM Delivery' }],
  ['/SCDL/DB_PROCH_O', { desc: 'EWM Outbound Delivery Order Header', view: '/SCWM/PRDO', tcode: 'SE16N', area: 'EWM Delivery' }],
  ['/SCDL/DB_PROCI_O', { desc: 'EWM Outbound Delivery Order Item', view: '/SCWM/PRDO', tcode: 'SE16N', area: 'EWM Delivery' }],
  ['/SCDL/DB_STATUS', { desc: 'EWM Delivery Document Status Table', view: '/SCWM/PRDO', tcode: 'SE16N', area: 'EWM Delivery' }],
  ['/SCDL/BOLPPF', { desc: 'Links EWM Delivery Documents to PPF Trigger GUIDs', view: 'SPPFP', tcode: 'SE16N', area: 'EWM PPF' }],

  // ── Classic ECC LE-WM Tables (NOT EWM!) ────────────────────────────────────
  ['T301', { desc: 'Classic ECC LE-WM Storage Types (NOT EWM; EWM uses /SCWM/T301)', view: 'OML...', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],
  ['T302', { desc: 'Classic ECC LE-WM Storage Sections (NOT EWM; EWM uses /SCWM/T302)', view: 'OML...', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],
  ['T334B', { desc: 'Classic ECC LE-WM Storage Section Search Determination (NOT EWM; EWM uses /SCWM/TSECT_SQ)', view: 'OLML', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],
  ['T334P', { desc: 'Classic ECC LE-WM Storage Type Search Putaway/Removal (NOT EWM; EWM uses /SCWM/T334Q* & /SCWM/T334R*)', view: 'OLML', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],
  ['T334T', { desc: 'Classic ECC LE-WM Storage Type Search Sequence Definition (NOT EWM)', view: 'OLML', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],
  ['T334U', { desc: 'Classic ECC LE-WM Storage Type Search Texts (NOT EWM)', view: 'OLML', tcode: 'SE16N (ECC WM)', area: 'Classic WM' }],

  // ── S/4HANA Automations, Background Jobs, PPF, BRF+ & Workflows ────────────
  ['PPFTTRIGG', { desc: 'Post-Processing Framework (PPF) Actions & Triggers Runtime Table', view: 'SPPFP / SPPFCADM', tcode: 'SE16N', area: 'Automation / PPF' }],
  ['RSPPFPROCESS', { desc: 'ABAP Report for Processing Pending PPF Actions (executed via SPPFP or SM36/SM37)', view: 'SPPFP', tcode: 'SE38 / SA38', area: 'Automation / PPF' }],
  ['TBTCO', { desc: 'Background Job Status Overview Header Table (SM37 backend table)', view: 'SM37', tcode: 'SE16N', area: 'Background Jobs' }],
  ['TBTCP', { desc: 'Background Job Step Overview Table (program/variant steps inside SM37 jobs)', view: 'SM37', tcode: 'SE16N', area: 'Background Jobs' }],
  ['APOC_D_OR_ROOT', { desc: 'S/4HANA BRF+ Output Management Item Header', view: 'OPD', tcode: 'SE16N', area: 'Output Management' }],
  ['APOC_D_OR_ITEM', { desc: 'S/4HANA BRF+ Output Management Request Items', view: 'OPD', tcode: 'SE16N', area: 'Output Management' }],
  ['NAST', { desc: 'Classic ECC Message Status / Output Records (NACE)', view: 'NACE', tcode: 'SE16N', area: 'Output Management' }],
  ['SWWWIHEAD', { desc: 'SAP Business Workflow Work Item Header Table (SM/SWI1)', view: 'SWI1', tcode: 'SE16N', area: 'Workflow' }],
  ['SWFDVEVTYP', { desc: 'Workflow Event Type Linkages (SWE2)', view: 'SWE2', tcode: 'SE16N', area: 'Workflow' }],
  ['ARFCSSTATE', { desc: 'qRFC Outbound Queue Status (SMQ1 / SM58)', view: 'SMQ1', tcode: 'SE16N', area: 'Queues' }],
  ['TRFCQIN', { desc: 'qRFC Inbound Queue Entries (SMQ2)', view: 'SMQ2', tcode: 'SE16N', area: 'Queues' }],
  ['BALHDR', { desc: 'Application Log Header Table (SLG1 backend table)', view: 'SLG1', tcode: 'SE16N', area: 'Logging' }]
]);

// Known LLM hallucinations that MUST be trapped & corrected (never accepted)
const HALLUCINATED_SAP_OBJECTS = new Map([
  ['/SCWM/T302A', 'DOES NOT EXIST in SAP S/4HANA EWM. Real tables are /SCWM/T302 (Storage Sections) and /SCWM/TSECT_SQ (Storage Section Search Sequence).'],
  ['/SCWM/T302S', 'DOES NOT EXIST in SAP S/4HANA EWM. Real table/view for Storage Section Search Sequence is /SCWM/TSECT_SQ (or /SCWM/T302 for Storage Section definitions).'],
  ['/SCWM/V_T302S', 'Unverified/classic confusion. Maintenance view for EWM Storage Section Search Sequence is /SCWM/V_TSECT_SQ (table /SCWM/TSECT_SQ).'],
  ['/SCWM/T334B', 'DOES NOT EXIST in SAP S/4HANA EWM. T334B (without /SCWM/) is Classic ECC WM; in EWM, Storage Section Search Sequence is /SCWM/TSECT_SQ, Putaway Type Search is /SCWM/T334Q / /SCWM/T334QS, and Stock Removal Type Search is /SCWM/T334R / /SCWM/T334RS.'],
  ['/SCWM/T334P', 'DOES NOT EXIST in SAP S/4HANA EWM. T334P is Classic ECC WM; in EWM use /SCWM/T334Q / /SCWM/T334QS (Putaway) and /SCWM/T334R / /SCWM/T334RS (Stock Removal).'],
  ['/SCWM/T334T', 'DOES NOT EXIST in SAP S/4HANA EWM. T334T is Classic ECC WM; EWM uses /SCWM/T334QST (Putaway) and /SCWM/T334RST (Stock Removal).'],
  ['/SCWM/T334U', 'DOES NOT EXIST in SAP S/4HANA EWM. T334U is Classic ECC WM; EWM uses /SCWM/T334QS (Putaway) and /SCWM/T334RS (Stock Removal).'],
  ['/SCWM/T334S', 'DOES NOT EXIST in SAP S/4HANA EWM. EWM Storage Type Search Sequence tables are /SCWM/T334QS (Putaway) and /SCWM/T334RS (Stock Removal).'],
  ['/SCWM/MATLWH', 'INCORRECT NAMESPACE — /SCWM/MATLWH is not the physical transparent table in SE11; the real EWM Warehouse Product Master table is /SAPAPO/MATLWH (linked via MATID from /SAPAPO/MATKEY and SCUGUID from /SCWM/T300_MD).'],
  ['/SCWM/MATLWHST', 'INCORRECT NAMESPACE — real EWM Storage-Type Product Master table is /SAPAPO/MATLWHST.'],
  ['/SCWM/MATLOC', 'INCORRECT NAMESPACE — real SCM/EWM Location Product table is /SAPAPO/MATLOC (and storage-type product master is /SAPAPO/MATLWHST).'],
  ['/SAPAPO/MATMAR', 'Non-existent table name. Real APO/EWM unit of measure table is /SAPAPO/MARM and text table is /SAPAPO/MATTXT.'],
  ['/SCWM/MATLT', 'INCORRECT NAMESPACE — real EWM product description table is /SAPAPO/MATTXT.'],
  ['/SCWM/MARC', 'DOES NOT EXIST in SAP EWM — EWM uses /SAPAPO/MATKEY + /SAPAPO/MATLWH (not MARC).'],
  ['/SCWM/CCMS', 'DOES NOT EXIST for EWM Product Master — real table is /SAPAPO/MATLWH.'],
  ['/SCWM/TDEPO', 'Non-existent transaction. Real EWM warehouse/PED assignments use /SCWM/LGNBP, /SCWM/VTMAPPLANT, and /SCWM/V_TMAPSTLO.'],
  ['/SCWM/RESETBUFFER', 'Non-existent EWM transaction. Standard ABAP buffer reset is /$SYNC.'],
  ['/SCWM/RESET_BUFFER', 'Non-existent EWM transaction. Standard ABAP buffer reset is /$SYNC.'],
  ['SAPSWM', 'Non-existent Business Partner role. Standard S/4HANA BP roles are FLCU00/FLCU01 and FLVN00/FLVN01.']
]);

function isTableLikeToken(tok) {
  const u = (tok || '').toUpperCase();
  return (
    /^\/SCWM\/T3\d{2}/.test(u) ||
    /^\/SCWM\/TSECT/.test(u) ||
    /^\/SCWM\/V_/.test(u) ||
    /^\/SCWM\/(?:LAGP|AQUA|QUAN|ORDIM|HUHDR|HUREF|WHO|TU_DLV|MATL|TSORT|TMAP)/.test(u) ||
    /^\/SAPAPO\/MAT/.test(u) ||
    /^\/SAPAPO\/MARM$/.test(u) ||
    /^\/SCDL\/DB_/.test(u) ||
    /^\/SCDL\/BOLPPF$/.test(u) ||
    /(?:_SQ|TRIGG|HEAD|ITEM)$/.test(u)
  );
}

/**
 * Given the user prompt and recent history, injects authoritative verified SAP table/object facts
 * BEFORE LLM generation so the model starts with exact SE11/SE16N names instead of guessing.
 */
function buildTopicTableFacts(userPrompt = '', priorHistory = []) {
  const combinedHistory = priorHistory
    .filter(m => m.role === 'user')
    .slice(-4)
    .map(m => m.content || '')
    .join(' ');
  const corpus = `${combinedHistory} ${userPrompt}`.toLowerCase();

  const blocks = [];

  // 1. Storage Section & Storage Section Search Sequence
  if (/(storage section|tsect|t302|t334b|section search|section sequence|t302a|t302s)/i.test(corpus)) {
    blocks.push(`### VERIFIED EWM STORAGE SECTION TABLES (DO NOT USE /SCWM/T302A OR /SCWM/T302S):
- **Storage Section Search Sequence (SAP EWM)**: **\`/SCWM/TSECT_SQ\`** (Header/Sequence Table; Maintenance View: \`/SCWM/V_TSECT_SQ\`, Texts: \`/SCWM/TSECT_SQT\`). Note: \`/SCWM/TSECT_SQ\` can also be checked in \`SE11\`/\`SE16N\` or maintained in \`SPRO\` -> SCM Extended Warehouse Management -> Extended Warehouse Management -> Goods Receipt Process -> Strategies -> Storage Section Search -> Create Storage Section Search Sequence.
- **Storage Section Definition (SAP EWM)**: **\`/SCWM/T302\`** (Texts: \`/SCWM/T302T\`; View: \`/SCWM/V_T302\`).
- **Storage Section Indicator (SAP EWM)**: **\`/SCWM/T304\`** (Texts: \`/SCWM/T304T\`).
- **CRITICAL**: \`/SCWM/T302A\`, \`/SCWM/T302S\`, and \`/SCWM/T334B\` **DO NOT EXIST** in standard SAP S/4HANA EWM! (\`T334B\` without \`/SCWM/\` is only a **Classic ECC LE-WM** table for storage section search). NEVER claim \`/SCWM/T302A\` or \`/SCWM/T302S\` exist.`);
  }

  // 2. Storage Type & Storage Type Search Sequence
  if (/(storage type|t301|t334|putaway search|removal search|search sequence)/i.test(corpus)) {
    blocks.push(`### VERIFIED EWM STORAGE TYPE & SEARCH SEQUENCE TABLES:
- **Storage Type Definition (SAP EWM)**: **\`/SCWM/T301\`** (Texts: \`/SCWM/T301T\`, Maintenance View: \`/SCWM/V_T301\`).
- **Putaway Storage Type Search Sequence (SAP EWM)**: **\`/SCWM/T334Q\`** (Determination), **\`/SCWM/T334QS\`** (Sequence Assignment), **\`/SCWM/T334QSD\`** (Sequence Definition), \`/SCWM/T334QA\` (Access Optimization).
- **Stock Removal Storage Type Search Sequence (SAP EWM)**: **\`/SCWM/T334R\`** (Determination), **\`/SCWM/T334RS\`** (Sequence Assignment), **\`/SCWM/T334RSD\`** (Sequence Definition), \`/SCWM/T334RA\` (Access Optimization).
- **Note on Classic ECC WM**: Tables \`T334P\`, \`T334B\`, \`T334T\`, \`T334U\` belong to **Classic ECC LE-WM** (not EWM). Do NOT put a \`/SCWM/\` prefix on \`T334P\`, \`T334B\`, \`T334T\`, or \`T334U\`.`);
  }

  // 3. EWM Warehouse Product Master Data
  if (/(warehouse product|product master|matlwh|matkey|\/scwm\/mat1|paci|srci|scuguid)/i.test(corpus)) {
    blocks.push(`### VERIFIED EWM WAREHOUSE PRODUCT MASTER TABLES (IN \`/SAPAPO/\` KERNEL NAMESPACE, NOT \`/SCWM/MATLWH\`):
- **Global Product Master Key**: **\`/SAPAPO/MATKEY\`** (maps \`MATNR\` to internal \`MATID\` GUID) & **\`/SAPAPO/MATTXT\`** (descriptions).
- **Warehouse-Specific Product Data (Warehouse Data tab of \`/SCWM/MAT1\`)**: **\`/SAPAPO/MATLWH\`** (Keyed by \`MATID\`, \`SCUGUID\` Supply Chain Unit GUID from \`/SCWM/T300_MD\`, and \`ENTITLED\` Party Entitled to Dispose; holds Putaway Control Indicator \`PTWY_IND\`, Stock Removal Indicator, Storage Section Indicator).
- **Storage-Type-Specific Product Data**: **\`/SAPAPO/MATLWHST\`** (fixed bin flags, min/max replenishment qty per storage type).
- **Important**: \`/SCWM/MATLWH\`, \`/SCWM/MATLT\`, \`/SCWM/MARC\` do **NOT** exist as standard transparent tables in SE11; the real physical tables reside in \`/SAPAPO/\`. Map physical Warehouse Number \`LGNUM\` to \`SCUGUID\` via table **\`/SCWM/T300_MD\`** first before querying \`/SAPAPO/MATLWH\` in \`SE16N\`.`);
  }

  // 4. S/4HANA Automations, Background Jobs, PPF & Output
  if (/(automation|automations|ppf|sppfp|sppfca|background job|sm37|tbtco|triggered|auto warehouse task|output)/i.test(corpus)) {
    blocks.push(`### VERIFIED SAP S/4HANA & EWM AUTOMATION / PPF / JOB CHECKS:
- **EWM & Delivery Automations (PPF - Post-Processing Framework)**:
  - Configuration / Action Profiles: **\`SPPFCADM\`** (General PPF Admin) & **\`/SCWM/PRPPF\`** (EWM PPF condition/action settings).
  - Process / Reprocess / View PPF Triggers: **\`SPPFP\`** (runs report \`RSPPFPROCESS\`) and runtime trigger table **\`PPFTTRIGG\`** in \`SE16N\` (delivery-to-PPF link table: \`/SCDL/BOLPPF\`). Also inspect logs in \`SLG1\` (Object \`/SCWM/WME\`, Subobject \`PPF\`).
- **Background Jobs & Scheduled Automations**: **\`SM37\`** (Monitor Jobs) / **\`SM36\`** (Schedule Jobs) — Database tables **\`TBTCO\`** (Job Header/Status) and **\`TBTCP\`** (Job Steps/Programs).
- **S/4HANA BRF+ Output Management**: Transaction **\`OPD\`** (*Output Parameter Determination*) / **\`BRFPLUS\`** — Tables **\`APOC_D_OR_ROOT\`**, **\`APOC_D_OR_ITEM\`** (vs. classic ECC \`NACE\` / \`NAST\`).
- **Workflows & Event Linkages**: **\`SWI1\`** (Work items, table \`SWWWIHEAD\`), **\`SWE2\`** (Event type linkages, table \`SWFDVEVTYP\`), **\`SWDD\`**.
- **Asynchronous Queues**: **\`SMQ1\`** / **\`SMQ2\`** / **\`SBGRFCMON\`** (Queue monitors) and **\`SM58\`** (tRFC errors).`);
  }

  // 5. EWM Bins, Stock & Warehouse Tasks
  if (/(storage bin|quant|lagp|aqua|ordim|huhdr|stock table|warehouse task table)/i.test(corpus)) {
    blocks.push(`### VERIFIED EWM EXECUTION & STOCK TABLES (SE11 / SE16N):
- **Storage Bins**: **\`/SCWM/LAGP\`** | **Available Stock**: **\`/SCWM/AQUA\`** | **Quant Attributes**: **\`/SCWM/QUAN\`**
- **Warehouse Tasks**: **\`/SCWM/ORDIM_O\`** (Open), **\`/SCWM/ORDIM_C\`** (Confirmed), **\`/SCWM/ORDIM_L\`** (Log)
- **Warehouse Orders**: **\`/SCWM/WHO\`** | **Handling Units**: **\`/SCWM/HUHDR\`** | **Delivery Header/Item**: **\`/SCDL/DB_PROCH_I\`** / **\`/SCDL/DB_PROCH_O\`**`);
  }

  return blocks.join('\n\n');
}

/**
 * Strips/neutralizes hallucinated identifiers from earlier assistant turns in priorHistory
 * so multi-turn memory does not reinforce an incorrect table/T-code guess.
 */
function cleanHistoryHallucinations(priorHistory = []) {
  if (!Array.isArray(priorHistory)) return [];
  return priorHistory.map(m => {
    if (!m || m.role === 'user' || !m.content) return m;
    let content = m.content;
    // Strip stale [Verify in SE93] tags so model doesn't mimic them
    content = content.replace(/\s*\[Verify in SE93\]/gi, '');
    // Flag previously hallucinated objects in old assistant turns so the model won't double down on them
    for (const [fakeObj, reason] of HALLUCINATED_SAP_OBJECTS.entries()) {
      const esc = fakeObj.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const rx = fakeObj.startsWith('/') ? new RegExp(`${esc}\\b`, 'gi') : new RegExp(`\\b${esc}\\b`, 'gi');
      if (rx.test(content)) {
        content = content.replace(rx, `[UNVERIFIED-OLD-CLAIM:${fakeObj}]`);
      }
    }
    return { ...m, content };
  });
}

module.exports = {
  VERIFIED_SAP_TABLES,
  HALLUCINATED_SAP_OBJECTS,
  isTableLikeToken,
  buildTopicTableFacts,
  cleanHistoryHallucinations
};
