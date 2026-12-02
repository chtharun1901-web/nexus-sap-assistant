/**
 * ══════════════════════════════════════════════════════════════════════════════
 * SAP RF & WEBSITE SCREEN DESIGNER ENGINE
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Synthesizes authentic SAP EWM /SCWM/RFUI ITSmobile multi-screen flows
 * (8x40 / 16x20 / mobgui) and modern SAP Fiori Horizon / Website UI specs.
 * Uses Gemini JSON synthesis when an API key is available, with a rich,
 * prompt-aware deterministic fallback so generation never fails.
 */

const { callGeminiJson } = require('./NexusGenAiEngine.js');

function resolveMode(prompt = '', mode = 'auto') {
  const normalizedMode = String(mode || 'auto').toLowerCase().trim();
  if (normalizedMode === 'rf' || normalizedMode === 'web' || normalizedMode === 'both') {
    return normalizedMode;
  }

  const p = String(prompt || '').toLowerCase();

  const asksBoth =
    /\bboth\b/.test(p) ||
    (/\brf\b|\/scwm\/rfui|handheld|scanner|barcode|zebra|itsmobile/.test(p) &&
      /\bweb\b|website|portal|dashboard|fiori|landing page|web app|analytics|ecommerce/.test(p));

  if (asksBoth) return 'both';

  const rfRegex =
    /(\brf\b|\/scwm\/rfui|rfui|handheld|scanner|barcode|zebra|itsmobile|putaway|picking|\bbin\b|\bhu\b|handling unit|warehouse mobile|mobgui|8x40|16x20|cycle count|yard check)/i;
  const webRegex =
    /(website|landing page|web app|portal|dashboard|fiori|form page|analytics|ecommerce|e-commerce|cockpit|ui5|web ui|web interface)/i;

  const isRf = rfRegex.test(p);
  const isWeb = webRegex.test(p);

  if (isRf && isWeb) return 'both';
  if (isRf) return 'rf';
  if (isWeb) return 'web';

  // Default 'rf' for EWM/warehouse scan flows and 'web' otherwise
  if (/\b(ewm|warehouse|wms|storage type|lgpla|huident|tanum|inbound|outbound|staging)\b/i.test(p)) {
    return 'rf';
  }
  return 'web';
}

function buildSystemInstruction(resolvedMode, rfProfile, sapTheme) {
  return `You are a Principal SAP EWM Functional Architect & SAP Fiori UX Designer.
Generate a structured JSON screen design specification for mode="${resolvedMode}", rfProfile="${rfProfile}", sapTheme="${sapTheme}".

CRITICAL RULES:
1. Return ONLY valid JSON matching the exact schema below—no markdown, no commentary.
2. For SAP EWM RF (/SCWM/RFUI, ITSmobile):
   - Use authentic SAP EWM DDIC field names: HUIDENT, LGPLA, NLPLA, VLPLA, VLENR, MATNR, TANUM, WHO, NISTA, VSOLA, MEINS, LGNUM, LGTYP, NLTYP, TU_NUM, VBELN, IVNUM, CHARG, VFDAT.
   - Use real SAP EWM tables (/SCWM/ORDIM_O, /SCWM/ORDIM_C, /SCWM/LAGP, /SCWM/HUHDR, /SCWM/WHO, /SCWM/T346, /SCWM/TU_DLV, /SCWM/PI_IT_C) and real exception codes (SPLT, DIFF, CHBD, SHRT, DAMA, ZERO, RECN, BINS).
   - Provide 3-4 sequential screens (e.g. Scan/Identify -> Confirm Source -> Confirm Destination / Exception) tailored to "${rfProfile}" (8x40, 16x20, or mobgui) with authentic Dynpro numbers (e.g. "0100", "0200", "0300") and F1-F4 function keys.
3. For Website / SAP Fiori Horizon UI:
   - Provide clean, modern enterprise UI structure: appTitle, navTabs, kpis (3-4 metrics), primaryActions, filterFields, and rich sections (table, form, cards, or hero/grid depending on prompt).
4. Include "rfDesign" when resolvedMode is "rf" or "both". Include "webDesign" when resolvedMode is "web" or "both".

EXACT JSON SCHEMA:
{
  "meta": {
    "title": "string",
    "subtitle": "string",
    "module": "string (e.g. SAP EWM / Fiori UX / Web)",
    "tcodeOrApp": "string (e.g. /SCWM/RFUI or Fiori App F3456)",
    "ddicTables": ["string"],
    "apisOrOData": ["string"]
  },
  "rfDesign": {
    "logicalTransaction": "string (e.g. PTWYHU)",
    "presentationDevice": "${rfProfile}",
    "screens": [
      {
        "id": "scr-1",
        "stepNumber": 1,
        "screenTitle": "string",
        "dynpro": "0100",
        "statusBanner": { "type": "info|success|warning|error", "text": "string" },
        "fields": [
          {
            "id": "fld-1",
            "label": "string",
            "ddic": "string",
            "type": "scan|text|number|readonly|select",
            "value": "string",
            "placeholder": "string",
            "required": true,
            "width": "full|half"
          }
        ],
        "functionKeys": [
          { "key": "F1", "label": "Save", "action": "SAVE", "variant": "primary|secondary|danger|ghost" }
        ],
        "exceptionCodes": ["DIFF", "CHBD"],
        "validationHint": "string"
      }
    ]
  },
  "webDesign": {
    "appTitle": "string",
    "navTabs": ["string"],
    "kpis": [
      { "label": "string", "value": "string", "delta": "string", "tone": "positive|neutral|warning|critical" }
    ],
    "primaryActions": [
      { "label": "string", "variant": "emphasized|standard|transparent" }
    ],
    "filterFields": [
      { "label": "string", "value": "string", "options": ["string"] }
    ],
    "sections": [
      {
        "type": "table|form|cards|hero",
        "title": "string",
        "columns": ["string"],
        "rows": [["string"]],
        "fields": [{ "label": "string", "value": "string", "type": "text|select|date|number" }],
        "cards": [{ "title": "string", "subtitle": "string", "metric": "string", "badge": "string" }]
      }
    ]
  }
}`;
}

function normalizeRfDesign(raw, rfProfile) {
  if (!raw || typeof raw !== 'object') return undefined;
  const screens = Array.isArray(raw.screens) ? raw.screens : [];
  return {
    logicalTransaction: raw.logicalTransaction || 'RF_FLOW',
    presentationDevice: raw.presentationDevice || rfProfile || '16x20',
    screens: screens.map((scr, idx) => ({
      id: scr.id || `scr-${idx + 1}`,
      stepNumber: Number(scr.stepNumber) || idx + 1,
      screenTitle: scr.screenTitle || `Step ${idx + 1}`,
      dynpro: scr.dynpro || `0${idx + 1}00`,
      statusBanner: {
        type: scr.statusBanner?.type || 'info',
        text: scr.statusBanner?.text || 'Ready for RF input'
      },
      fields: Array.isArray(scr.fields)
        ? scr.fields.map((f, fIdx) => ({
            id: f.id || `fld-${idx + 1}-${fIdx + 1}`,
            label: f.label || 'Field',
            ddic: f.ddic || 'CHAR20',
            type: f.type || 'text',
            value: f.value != null ? String(f.value) : '',
            placeholder: f.placeholder || '',
            required: Boolean(f.required),
            width: f.width === 'half' ? 'half' : 'full'
          }))
        : [],
      functionKeys: Array.isArray(scr.functionKeys)
        ? scr.functionKeys.map((fk) => ({
            key: fk.key || 'F1',
            label: fk.label || 'OK',
            action: fk.action || 'SUBMIT',
            variant: fk.variant || 'secondary'
          }))
        : [
            { key: 'F1', label: 'Save', action: 'SAVE', variant: 'primary' },
            { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
          ],
      exceptionCodes: Array.isArray(scr.exceptionCodes) ? scr.exceptionCodes : [],
      validationHint: scr.validationHint || ''
    }))
  };
}

function normalizeWebDesign(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  return {
    appTitle: raw.appTitle || 'Enterprise Application',
    navTabs: Array.isArray(raw.navTabs) ? raw.navTabs : ['Overview', 'Operations', 'Analytics'],
    kpis: Array.isArray(raw.kpis)
      ? raw.kpis.map((k) => ({
          label: k.label || 'Metric',
          value: k.value != null ? String(k.value) : '0',
          delta: k.delta != null ? String(k.delta) : '',
          tone: k.tone || 'neutral'
        }))
      : [],
    primaryActions: Array.isArray(raw.primaryActions)
      ? raw.primaryActions.map((a) => ({
          label: a.label || 'Action',
          variant: a.variant || 'standard'
        }))
      : [],
    filterFields: Array.isArray(raw.filterFields)
      ? raw.filterFields.map((ff) => ({
          label: ff.label || 'Filter',
          value: ff.value != null ? String(ff.value) : '',
          options: Array.isArray(ff.options) ? ff.options : []
        }))
      : [],
    sections: Array.isArray(raw.sections)
      ? raw.sections.map((s) => ({
          type: s.type || 'table',
          title: s.title || 'Details',
          columns: Array.isArray(s.columns) ? s.columns : [],
          rows: Array.isArray(s.rows) ? s.rows : [],
          fields: Array.isArray(s.fields) ? s.fields : [],
          cards: Array.isArray(s.cards) ? s.cards : []
        }))
      : []
  };
}

function buildRfFallback(prompt, rfProfile) {
  const p = String(prompt || '').toLowerCase();

  if (/\b(pick|picking|outbound|wave|cart)\b/.test(p)) {
    return {
      meta: {
        title: 'SAP EWM RF System-Guided Picking',
        subtitle: 'ITSmobile /SCWM/RFUI outbound picking & HU verification flow',
        module: 'SAP EWM (Outbound)',
        tcodeOrApp: '/SCWM/RFUI (PICKHU)',
        ddicTables: ['/SCWM/ORDIM_O', '/SCWM/WHO', '/SCWM/LAGP', '/SCWM/HUHDR'],
        apisOrOData: ['API_WAREHOUSE_ORDER_TASK_2', '/SCWM/CL_RF_PICK']
      },
      rfDesign: {
        logicalTransaction: 'PIHU',
        presentationDevice: rfProfile,
        screens: [
          {
            id: 'scr-1',
            stepNumber: 1,
            screenTitle: 'Select Warehouse Order / Queue',
            dynpro: '0100',
            statusBanner: { type: 'info', text: 'Scan WO or press F1 for system-guided assignment' },
            fields: [
              { id: 'fld-1', label: 'Whse No.', ddic: 'LGNUM', type: 'readonly', value: 'EW01', placeholder: '', required: true, width: 'half' },
              { id: 'fld-2', label: 'Queue', ddic: 'QUEUE', type: 'text', value: 'OB-PICK-01', placeholder: 'Enter Queue', required: true, width: 'half' },
              { id: 'fld-3', label: 'Whse Order', ddic: 'WHO', type: 'scan', value: '', placeholder: 'Scan WO Barcode', required: true, width: 'full' }
            ],
            functionKeys: [
              { key: 'F1', label: 'Next', action: 'NEXT_STEP', variant: 'primary' },
              { key: 'F2', label: 'SysGuid', action: 'SYSTEM_GUIDED', variant: 'secondary' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: [],
            validationHint: 'Validates open WO in /SCWM/WHO for resource queue.'
          },
          {
            id: 'scr-2',
            stepNumber: 2,
            screenTitle: 'Confirm Source Bin & Pick Qty',
            dynpro: '0200',
            statusBanner: { type: 'warning', text: 'Verify source bin check digit before picking' },
            fields: [
              { id: 'fld-4', label: 'Whse Task', ddic: 'TANUM', type: 'readonly', value: '100045821', placeholder: '', required: true, width: 'half' },
              { id: 'fld-5', label: 'Source Bin', ddic: 'VLPLA', type: 'scan', value: '', placeholder: 'Scan 01-A-04-02', required: true, width: 'half' },
              { id: 'fld-6', label: 'Product', ddic: 'MATNR', type: 'readonly', value: 'MAT-400921', placeholder: '', required: false, width: 'full' },
              { id: 'fld-7', label: 'Src HU', ddic: 'HUIDENT', type: 'scan', value: '', placeholder: 'Scan Source HU', required: true, width: 'half' },
              { id: 'fld-8', label: 'Act. Qty (EA)', ddic: 'NISTA', type: 'number', value: '24', placeholder: 'Target: 24', required: true, width: 'half' }
            ],
            functionKeys: [
              { key: 'F1', label: 'Confirm', action: 'CONFIRM_PICK', variant: 'primary' },
              { key: 'F2', label: 'Diff', action: 'EXCEPTION_DIFF', variant: 'danger' },
              { key: 'F3', label: 'Split', action: 'EXCEPTION_SPLT', variant: 'secondary' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: ['DIFF', 'SPLT', 'SHRT', 'BINS'],
            validationHint: 'Checks /SCWM/ORDIM_O-VLPLA and verification profile.'
          },
          {
            id: 'scr-3',
            stepNumber: 3,
            screenTitle: 'Drop Pick HU at GI-Zone',
            dynpro: '0300',
            statusBanner: { type: 'success', text: 'Pick confirmed. Move HU to staging bin' },
            fields: [
              { id: 'fld-9', label: 'Pick HU', ddic: 'HUIDENT', type: 'readonly', value: '8000019284', placeholder: '', required: true, width: 'full' },
              { id: 'fld-10', label: 'Dest. Bin', ddic: 'NLPLA', type: 'scan', value: '', placeholder: 'Scan GI-STAGE-04', required: true, width: 'full' }
            ],
            functionKeys: [
              { key: 'F1', label: 'Finish', action: 'COMPLETE_WO', variant: 'primary' },
              { key: 'F2', label: 'ChgBin', action: 'EXCEPTION_CHBD', variant: 'secondary' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: ['CHBD'],
            validationHint: 'Updates /SCWM/ORDIM_C and releases HU at staging bay.'
          }
        ]
      }
    };
  }

  if (/\b(inbound|receiving|unload|asn|door)\b/.test(p) && !/\bputaway\b/.test(p)) {
    return {
      meta: {
        title: 'SAP EWM RF Inbound Unloading & GR',
        subtitle: 'ITSmobile /SCWM/RFUI ASN & TU receiving flow',
        module: 'SAP EWM (Inbound)',
        tcodeOrApp: '/SCWM/RFUI (UNLOAD)',
        ddicTables: ['/SCWM/TU_DLV', '/SCWM/HUHDR', '/SCWM/ORDIM_O'],
        apisOrOData: ['API_INBOUND_DELIVERY_SRV', '/SCWM/CL_RF_UNLD']
      },
      rfDesign: {
        logicalTransaction: 'UNLDTU',
        presentationDevice: rfProfile,
        screens: [
          {
            id: 'scr-1',
            stepNumber: 1,
            screenTitle: 'Identify Door / TU / ASN',
            dynpro: '0100',
            statusBanner: { type: 'info', text: 'Scan Door or Transportation Unit barcode' },
            fields: [
              { id: 'fld-1', label: 'Door', ddic: 'DOOR', type: 'scan', value: 'D-04', placeholder: 'Scan Dock Door', required: true, width: 'half' },
              { id: 'fld-2', label: 'TU Number', ddic: 'TU_NUM', type: 'scan', value: '', placeholder: 'Scan TU / Trailer', required: true, width: 'half' },
              { id: 'fld-3', label: 'Inbound Dlv', ddic: 'VBELN', type: 'text', value: '180004912', placeholder: 'Optional ASN', required: false, width: 'full' }
            ],
            functionKeys: [
              { key: 'F1', label: 'Next', action: 'NEXT_STEP', variant: 'primary' },
              { key: 'F3', label: 'CreateHU', action: 'CREATE_HU', variant: 'secondary' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: ['NORE'],
            validationHint: 'Verifies TU arrival status in /SCWM/TU_DLV.'
          },
          {
            id: 'scr-2',
            stepNumber: 2,
            screenTitle: 'Unload & Post Goods Receipt',
            dynpro: '0200',
            statusBanner: { type: 'info', text: 'Scan incoming pallet HU to post GR' },
            fields: [
              { id: 'fld-4', label: 'HU Ident', ddic: 'HUIDENT', type: 'scan', value: '', placeholder: 'Scan SSCC / HU', required: true, width: 'full' },
              { id: 'fld-5', label: 'Material', ddic: 'MATNR', type: 'readonly', value: 'RAW-99102', placeholder: '', required: false, width: 'half' },
              { id: 'fld-6', label: 'Qty (PC)', ddic: 'NISTA', type: 'number', value: '48', placeholder: '48', required: true, width: 'half' },
              { id: 'fld-7', label: 'GR Zone Bin', ddic: 'NLPLA', type: 'scan', value: 'GR-ZONE-01', placeholder: 'Scan Staging Bin', required: true, width: 'full' }
            ],
            functionKeys: [
              { key: 'F1', label: 'PostGR', action: 'POST_GR', variant: 'primary' },
              { key: 'F2', label: 'Damage', action: 'EXCEPTION_DAMA', variant: 'danger' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: ['DAMA', 'DIFF'],
            validationHint: 'Triggers PPF /SCWM/PRDI GR posting & creates putaway WT.'
          }
        ]
      }
    };
  }

  if (/\b(cycle|count|inventory|pi)\b/.test(p)) {
    return {
      meta: {
        title: 'SAP EWM RF Physical Inventory Count',
        subtitle: 'ITSmobile /SCWM/RFUI cycle counting & bin verification',
        module: 'SAP EWM (Physical Inventory)',
        tcodeOrApp: '/SCWM/RFUI (PI_CNT)',
        ddicTables: ['/SCWM/PI_IT_C', '/SCWM/LAGP', '/SCWM/HUHDR'],
        apisOrOData: ['/SCWM/CL_RF_PI', 'API_WAREHOUSE_PHYS_INV']
      },
      rfDesign: {
        logicalTransaction: 'PICNT',
        presentationDevice: rfProfile,
        screens: [
          {
            id: 'scr-1',
            stepNumber: 1,
            screenTitle: 'Select PI Document / Bin',
            dynpro: '0100',
            statusBanner: { type: 'info', text: 'Scan PI document or storage bin to begin count' },
            fields: [
              { id: 'fld-1', label: 'PI Doc', ddic: 'IVNUM', type: 'scan', value: 'PI-2026-088', placeholder: 'Scan PI Doc', required: true, width: 'half' },
              { id: 'fld-2', label: 'Storage Bin', ddic: 'LGPLA', type: 'scan', value: '', placeholder: 'Scan Bin 02-B-11', required: true, width: 'half' }
            ],
            functionKeys: [
              { key: 'F1', label: 'Count', action: 'START_COUNT', variant: 'primary' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: [],
            validationHint: 'Locks bin in /SCWM/PI_IT_C for active count.'
          },
          {
            id: 'scr-2',
            stepNumber: 2,
            screenTitle: 'Enter Counted Quantity',
            dynpro: '0200',
            statusBanner: { type: 'warning', text: 'Blind count active — enter physical quantity' },
            fields: [
              { id: 'fld-3', label: 'HU Ident', ddic: 'HUIDENT', type: 'scan', value: '', placeholder: 'Scan HU', required: true, width: 'full' },
              { id: 'fld-4', label: 'Product', ddic: 'MATNR', type: 'scan', value: '', placeholder: 'Scan Material', required: true, width: 'half' },
              { id: 'fld-5', label: 'Counted Qty', ddic: 'NISTA', type: 'number', value: '', placeholder: '0', required: true, width: 'half' }
            ],
            functionKeys: [
              { key: 'F1', label: 'Save', action: 'SAVE_COUNT', variant: 'primary' },
              { key: 'F2', label: 'ZeroBin', action: 'ZERO_COUNT', variant: 'danger' },
              { key: 'F3', label: 'Recount', action: 'EXCEPTION_RECN', variant: 'secondary' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: ['ZERO', 'DIFF', 'RECN'],
            validationHint: 'Posts count result to /SCWM/PI_IT_C.'
          }
        ]
      }
    };
  }

  if (/\b(yard|gate|check-in|checkin|trailer)\b/.test(p)) {
    return {
      meta: {
        title: 'SAP EWM RF Yard Check-In & Door Move',
        subtitle: 'ITSmobile /SCWM/RFUI gatehouse & yard management flow',
        module: 'SAP EWM (Yard Management)',
        tcodeOrApp: '/SCWM/RFUI (YARD_IN)',
        ddicTables: ['/SCWM/TU_DLV', '/SCWM/YCL_BIN', '/SCWM/LAGP'],
        apisOrOData: ['/SCWM/CL_RF_YM', 'API_TRANSPORTATION_UNIT']
      },
      rfDesign: {
        logicalTransaction: 'YMCHKI',
        presentationDevice: rfProfile,
        screens: [
          {
            id: 'scr-1',
            stepNumber: 1,
            screenTitle: 'Yard Gate Check-In',
            dynpro: '0100',
            statusBanner: { type: 'info', text: 'Scan TU / Trailer License Plate at Checkpoint' },
            fields: [
              { id: 'fld-1', label: 'TU Number', ddic: 'TU_NUM', type: 'scan', value: '', placeholder: 'Scan TU Barcode', required: true, width: 'full' },
              { id: 'fld-2', label: 'Seal No.', ddic: 'SEAL_NO', type: 'text', value: '', placeholder: 'Enter Seal #', required: true, width: 'half' },
              { id: 'fld-3', label: 'Yard Bin', ddic: 'LGPLA', type: 'scan', value: 'YD-LANE-03', placeholder: 'Scan Yard Slot', required: true, width: 'half' }
            ],
            functionKeys: [
              { key: 'F1', label: 'CheckIn', action: 'CHECK_IN_TU', variant: 'primary' },
              { key: 'F2', label: 'Hold', action: 'EXCEPTION_HOLD', variant: 'danger' },
              { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
            ],
            exceptionCodes: ['HOLD', 'DOCK', 'REJC'],
            validationHint: 'Sets TU status ARRIVED at checkpoint in /SCWM/TU_DLV.'
          }
        ]
      }
    };
  }

  // Default RF: Putaway by HU
  return {
    meta: {
      title: 'SAP EWM RF Putaway by HU',
      subtitle: 'ITSmobile /SCWM/RFUI Handling Unit putaway & bin confirmation',
      module: 'SAP EWM (Putaway)',
      tcodeOrApp: '/SCWM/RFUI (PTWYHU)',
      ddicTables: ['/SCWM/ORDIM_O', '/SCWM/LAGP', '/SCWM/HUHDR'],
      apisOrOData: ['API_WAREHOUSE_ORDER_TASK_2', '/SCWM/CL_RF_PTWY']
    },
    rfDesign: {
      logicalTransaction: 'PTWYHU',
      presentationDevice: rfProfile,
      screens: [
        {
          id: 'scr-1',
          stepNumber: 1,
          screenTitle: 'Scan HU for Putaway',
          dynpro: '0100',
          statusBanner: { type: 'info', text: 'Scan Handling Unit at GR-ZONE' },
          fields: [
            { id: 'fld-1', label: 'Whse No.', ddic: 'LGNUM', type: 'readonly', value: 'EW01', placeholder: '', required: true, width: 'half' },
            { id: 'fld-2', label: 'Resource', ddic: 'RSRC', type: 'readonly', value: 'FL-07', placeholder: '', required: false, width: 'half' },
            { id: 'fld-3', label: 'HU Ident', ddic: 'HUIDENT', type: 'scan', value: '', placeholder: 'Scan SSCC / HU', required: true, width: 'full' }
          ],
          functionKeys: [
            { key: 'F1', label: 'Next', action: 'NEXT_STEP', variant: 'primary' },
            { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
          ],
          exceptionCodes: [],
          validationHint: 'Finds open putaway WT in /SCWM/ORDIM_O for HUIDENT.'
        },
        {
          id: 'scr-2',
          stepNumber: 2,
          screenTitle: 'Verify Destination Bin',
          dynpro: '0200',
          statusBanner: { type: 'warning', text: 'Move HU to High-Rack Bin 04-C-12-03' },
          fields: [
            { id: 'fld-4', label: 'Whse Task', ddic: 'TANUM', type: 'readonly', value: '100084210', placeholder: '', required: true, width: 'half' },
            { id: 'fld-5', label: 'Dest. Type', ddic: 'NLTYP', type: 'readonly', value: '0010', placeholder: '', required: false, width: 'half' },
            { id: 'fld-6', label: 'Dest. Bin', ddic: 'NLPLA', type: 'scan', value: '', placeholder: 'Scan 04-C-12-03', required: true, width: 'full' },
            { id: 'fld-7', label: 'Verif. HU', ddic: 'VLENR', type: 'scan', value: '', placeholder: 'Confirm HU', required: false, width: 'full' }
          ],
          functionKeys: [
            { key: 'F1', label: 'Confirm', action: 'CONFIRM_WT', variant: 'primary' },
            { key: 'F2', label: 'ChgBin', action: 'EXCEPTION_CHBD', variant: 'secondary' },
            { key: 'F3', label: 'Diff', action: 'EXCEPTION_DIFF', variant: 'danger' },
            { key: 'F4', label: 'Back', action: 'BACK', variant: 'ghost' }
          ],
          exceptionCodes: ['CHBD', 'DIFF', 'SPLT'],
          validationHint: 'Validates /SCWM/LAGP-VERIF check digit and capacity.'
        },
        {
          id: 'scr-3',
          stepNumber: 3,
          screenTitle: 'Putaway Complete',
          dynpro: '0300',
          statusBanner: { type: 'success', text: 'WT 100084210 confirmed. Stock available in 04-C-12-03' },
          fields: [
            { id: 'fld-8', label: 'Confirmed HU', ddic: 'HUIDENT', type: 'readonly', value: '8000091234', placeholder: '', required: false, width: 'half' },
            { id: 'fld-9', label: 'Final Bin', ddic: 'NLPLA', type: 'readonly', value: '04-C-12-03', placeholder: '', required: false, width: 'half' }
          ],
          functionKeys: [
            { key: 'F1', label: 'NewScan', action: 'RESET_FLOW', variant: 'primary' },
            { key: 'F4', label: 'Menu', action: 'MAIN_MENU', variant: 'ghost' }
          ],
          exceptionCodes: [],
          validationHint: 'WT moved to /SCWM/ORDIM_C.'
        }
      ]
    }
  };
}

function buildWebFallback(prompt) {
  const p = String(prompt || '').toLowerCase();

  if (/\b(ecommerce|e-commerce|store|shop|landing|product|saas|marketing)\b/.test(p)) {
    return {
      meta: {
        title: 'Modern Commerce & Product Portal',
        subtitle: 'Responsive web storefront and catalog experience',
        module: 'Web UI / Commerce',
        tcodeOrApp: 'WEB-STORE-01',
        ddicTables: ['MARA', 'MVKE', 'VBAK'],
        apisOrOData: ['API_PRODUCT_SRV', 'API_SALES_ORDER_SRV']
      },
      webDesign: {
        appTitle: 'Nexus Commerce Hub',
        navTabs: ['Catalog', 'Featured', 'Orders', 'Account'],
        kpis: [
          { label: 'Active SKUs', value: '1,420', delta: '+4.2%', tone: 'positive' },
          { label: 'Same-Day Dispatch', value: '98.4%', delta: '+0.8%', tone: 'positive' },
          { label: 'Avg. Fulfillment', value: '3.2 hrs', delta: '-18%', tone: 'positive' }
        ],
        primaryActions: [
          { label: 'New Order', variant: 'emphasized' },
          { label: 'Export Catalog', variant: 'standard' }
        ],
        filterFields: [
          { label: 'Category', value: 'All Products', options: ['All Products', 'Industrial', 'Electronics', 'Spare Parts'] },
          { label: 'Availability', value: 'In Stock', options: ['In Stock', 'Backorder', 'Pre-Order'] }
        ],
        sections: [
          {
            type: 'cards',
            title: 'Featured Offerings',
            columns: [],
            rows: [],
            fields: [],
            cards: [
              { title: 'Smart RF Terminal X9', subtitle: 'Android 14 · Long-Range 2D Imager', metric: '$1,290', badge: 'In Stock' },
              { title: 'Industrial Label Printer', subtitle: '300 DPI · Thermal Transfer', metric: '$840', badge: 'Popular' },
              { title: 'RFID Dock Portal Kit', subtitle: '4-Antenna UHF Gate Reader', metric: '$3,450', badge: 'Enterprise' }
            ]
          }
        ]
      }
    };
  }

  // Enterprise Fiori Horizon Warehouse / Operations Portal
  return {
    meta: {
      title: 'SAP Fiori Horizon Operations Cockpit',
      subtitle: 'Real-time warehouse monitor, exception queue & task analytics',
      module: 'SAP Fiori / EWM Monitor',
      tcodeOrApp: 'F3456 — Manage Warehouse Tasks',
      ddicTables: ['/SCWM/ORDIM_O', '/SCWM/WHO', '/SCWM/LAGP'],
      apisOrOData: ['API_WAREHOUSE_ORDER_TASK_2', 'C_WAREHOUSETASK_DEX']
    },
    webDesign: {
      appTitle: 'Warehouse Operations Cockpit',
      navTabs: ['Overview', 'Open Tasks', 'Exceptions', 'RF Resources'],
      kpis: [
        { label: 'Open Putaway WTs', value: '148', delta: '-12 vs 1h', tone: 'positive' },
        { label: 'Pick Completion', value: '94.2%', delta: '+2.1%', tone: 'positive' },
        { label: 'Blocked / Exceptions', value: '7', delta: '3 DIFF · 4 CHBD', tone: 'warning' },
        { label: 'Active RF Scanners', value: '32', delta: '96% online', tone: 'neutral' }
      ],
      primaryActions: [
        { label: 'Create Warehouse Task', variant: 'emphasized' },
        { label: 'Release Wave', variant: 'standard' },
        { label: 'Refresh', variant: 'transparent' }
      ],
      filterFields: [
        { label: 'Warehouse', value: 'EW01', options: ['EW01', 'EW02', 'DC01'] },
        { label: 'Queue', value: 'All Queues', options: ['All Queues', 'IB-PTWY-01', 'OB-PICK-01', 'PI-COUNT'] },
        { label: 'Status', value: 'Open & In Process', options: ['Open & In Process', 'Confirmed', 'Exception'] }
      ],
      sections: [
        {
          type: 'table',
          title: 'Active Warehouse Tasks (/SCWM/ORDIM_O)',
          columns: ['WT Number', 'Process', 'Source Bin', 'Dest. Bin', 'HU Ident', 'Exception', 'Status'],
          rows: [
            ['100084210', 'Putaway', 'GR-ZONE-01', '04-C-12-03', '8000091234', '—', 'In Process'],
            ['100045821', 'Picking', '01-A-04-02', 'GI-STAGE-04', '8000019284', 'DIFF', 'Exception'],
            ['100045899', 'Replenish', '08-D-01-01', '01-B-02-01', '8000077412', '—', 'Open'],
            ['100045912', 'Putaway', 'GR-ZONE-02', '04-A-09-02', '8000091301', 'CHBD', 'Confirmed']
          ],
          fields: [],
          cards: []
        },
        {
          type: 'form',
          title: 'Quick Exception Resolution',
          columns: [],
          rows: [],
          fields: [
            { label: 'Warehouse Task (TANUM)', value: '100045821', type: 'text' },
            { label: 'Exception Code', value: 'DIFF', type: 'select' },
            { label: 'Adjusted Dest. Bin (NLPLA)', value: '04-C-12-04', type: 'text' }
          ],
          cards: []
        }
      ]
    }
  };
}

function buildFallbackDesign({ prompt, resolvedMode, rfProfile, sapTheme }) {
  const rfPart = resolvedMode === 'rf' || resolvedMode === 'both' ? buildRfFallback(prompt, rfProfile) : null;
  const webPart = resolvedMode === 'web' || resolvedMode === 'both' ? buildWebFallback(prompt) : null;

  const meta =
    resolvedMode === 'both'
      ? {
          title: `${rfPart.meta.title} + Operations Portal`,
          subtitle: 'Synchronized /SCWM/RFUI handheld flow and SAP Fiori Horizon cockpit',
          module: 'SAP EWM + Fiori UX',
          tcodeOrApp: `${rfPart.meta.tcodeOrApp} / ${webPart.meta.tcodeOrApp}`,
          ddicTables: Array.from(new Set([...rfPart.meta.ddicTables, ...webPart.meta.ddicTables])),
          apisOrOData: Array.from(new Set([...rfPart.meta.apisOrOData, ...webPart.meta.apisOrOData]))
        }
      : (rfPart || webPart).meta;

  const result = {
    ok: true,
    engine: 'grounded-fallback',
    resolvedMode,
    sapTheme,
    rfProfile,
    meta
  };

  if (rfPart) result.rfDesign = rfPart.rfDesign;
  if (webPart) result.webDesign = webPart.webDesign;

  return result;
}

async function generateScreenDesign({
  prompt,
  mode = 'auto',
  rfProfile = '16x20',
  sapTheme = 'horizon_morning',
  apiKey
}) {
  const cleanPrompt = String(prompt || '').trim();
  const resolvedMode = resolveMode(cleanPrompt, mode);

  if (apiKey && typeof callGeminiJson === 'function') {
    try {
      const systemInstruction = buildSystemInstruction(resolvedMode, rfProfile, sapTheme);
      const userPrompt = `Design a complete, authentic UI specification for:\n"${cleanPrompt || 'SAP EWM RF Putaway by HU'}"\nMode: ${resolvedMode}\nRF Profile: ${rfProfile}\nSAP Theme: ${sapTheme}`;

      const raw = await callGeminiJson({
        prompt: userPrompt,
        systemInstruction,
        apiKey,
        temperature: 0.25,
        maxTokens: 4096
      });

      const meta = {
        title: raw?.meta?.title || 'SAP Screen Design',
        subtitle: raw?.meta?.subtitle || cleanPrompt.slice(0, 120),
        module: raw?.meta?.module || (resolvedMode === 'web' ? 'SAP Fiori / Web' : 'SAP EWM'),
        tcodeOrApp: raw?.meta?.tcodeOrApp || (resolvedMode === 'web' ? 'Fiori Horizon' : '/SCWM/RFUI'),
        ddicTables: Array.isArray(raw?.meta?.ddicTables) ? raw.meta.ddicTables : [],
        apisOrOData: Array.isArray(raw?.meta?.apisOrOData) ? raw.meta.apisOrOData : []
      };

      const result = {
        ok: true,
        engine: 'gemini',
        resolvedMode,
        sapTheme,
        rfProfile,
        meta
      };

      if (resolvedMode === 'rf' || resolvedMode === 'both') {
        result.rfDesign =
          normalizeRfDesign(raw?.rfDesign, rfProfile) ||
          buildRfFallback(cleanPrompt, rfProfile).rfDesign;
      }

      if (resolvedMode === 'web' || resolvedMode === 'both') {
        result.webDesign =
          normalizeWebDesign(raw?.webDesign) ||
          buildWebFallback(cleanPrompt).webDesign;
      }

      return result;
    } catch (err) {
      console.warn('[ScreenDesignerEngine] Gemini generation failed, using grounded fallback:', err.message);
    }
  }

  return buildFallbackDesign({
    prompt: cleanPrompt,
    resolvedMode,
    rfProfile,
    sapTheme
  });
}

module.exports = {
  generateScreenDesign,
  resolveMode
};
