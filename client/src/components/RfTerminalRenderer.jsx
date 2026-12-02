import React, { useState, useEffect, useMemo } from 'react';

const THEME_TOKENS = {
  horizon_morning: {
    id: 'horizon_morning',
    label: 'SAP Fiori Horizon (Morning)',
    bg: '#F5F6F7',
    card: '#FFFFFF',
    headerBg: '#FFFFFF',
    headerText: '#1D2D3E',
    headerBorder: '#E5E7EB',
    highlight: '#0070F2',
    highlightText: '#FFFFFF',
    highlightStrip: '#EBF5FF',
    success: '#188918',
    successBg: '#F1FDF1',
    warn: '#E9730C',
    warnBg: '#FFF8F0',
    error: '#BB0000',
    errorBg: '#FFF0F0',
    infoBg: '#EBF5FF',
    text: '#1D2D3E',
    mutedText: '#556B82',
    border: '#D9E0E6',
    inputBg: '#FFFFFF',
    inputBorder: '#89919A',
    scanBg: '#EBF5FF',
    scanBorder: '#0070F2',
    readonlyBg: '#F5F6F7',
    buttonBg: '#FFFFFF',
    buttonText: '#0070F2',
    buttonBorder: '#BCC3CA',
    radius: '10px',
    controlRadius: '10px',
    fontFamily: "'72', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    isClassic: false,
    isDark: false,
  },
  horizon_evening: {
    id: 'horizon_evening',
    label: 'SAP Fiori Horizon (Evening)',
    bg: '#12171C',
    card: '#1D232A',
    headerBg: '#1D232A',
    headerText: '#EAECEE',
    headerBorder: '#2E3742',
    highlight: '#4DB1FF',
    highlightText: '#12171C',
    highlightStrip: '#152738',
    success: '#36A41D',
    successBg: '#132615',
    warn: '#F59E0B',
    warnBg: '#2B2111',
    error: '#FF5C77',
    errorBg: '#31141C',
    infoBg: '#152738',
    text: '#EAECEE',
    mutedText: '#9AA7B5',
    border: '#2E3742',
    inputBg: '#12171C',
    inputBorder: '#475569',
    scanBg: '#13263A',
    scanBorder: '#4DB1FF',
    readonlyBg: '#161C22',
    buttonBg: '#242C35',
    buttonText: '#4DB1FF',
    buttonBorder: '#3B4754',
    radius: '10px',
    controlRadius: '10px',
    fontFamily: "'72', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    isClassic: false,
    isDark: true,
  },
  quartz_light: {
    id: 'quartz_light',
    label: 'SAP Quartz Light',
    bg: '#EDEFF0',
    card: '#FFFFFF',
    headerBg: '#354A5F',
    headerText: '#FFFFFF',
    headerBorder: '#2B3C4E',
    highlight: '#0A6ED1',
    highlightText: '#FFFFFF',
    highlightStrip: '#E5F0FA',
    success: '#107E3E',
    successBg: '#F1FDF6',
    warn: '#E9730C',
    warnBg: '#FEF7F1',
    error: '#BB0000',
    errorBg: '#FFEBEB',
    infoBg: '#E5F0FA',
    text: '#32363A',
    mutedText: '#6A6D70',
    border: '#D9D9D9',
    inputBg: '#FFFFFF',
    inputBorder: '#89919A',
    scanBg: '#F0F7FF',
    scanBorder: '#0A6ED1',
    readonlyBg: '#F7F7F7',
    buttonBg: '#FFFFFF',
    buttonText: '#0A6ED1',
    buttonBorder: '#0A6ED1',
    radius: '4px',
    controlRadius: '4px',
    fontFamily: "'72', 'Arial', 'Helvetica Neue', sans-serif",
    isClassic: false,
    isDark: false,
  },
  belize: {
    id: 'belize',
    label: 'SAP Belize',
    bg: '#FAFAFA',
    card: '#FFFFFF',
    headerBg: '#3F5161',
    headerText: '#FFFFFF',
    headerBorder: '#2F3D4A',
    highlight: '#0A6ED1',
    highlightText: '#FFFFFF',
    highlightStrip: '#EFF4F9',
    success: '#107E3E',
    successBg: '#F1FDF6',
    warn: '#E78C07',
    warnBg: '#FEF7EC',
    error: '#BB0000',
    errorBg: '#FFEBEB',
    infoBg: '#EFF4F9',
    text: '#333333',
    mutedText: '#666666',
    border: '#CCCCCC',
    inputBg: '#FFFFFF',
    inputBorder: '#BFBFBF',
    scanBg: '#EFF4F9',
    scanBorder: '#0A6ED1',
    readonlyBg: '#F2F2F2',
    buttonBg: '#F7F7F7',
    buttonText: '#333333',
    buttonBorder: '#BFBFBF',
    radius: '2px',
    controlRadius: '2px',
    fontFamily: "'72', 'Arial', sans-serif",
    isClassic: false,
    isDark: false,
  },
  itsmobile_classic: {
    id: 'itsmobile_classic',
    label: 'Original SAP RF (Signature)',
    bg: '#ECEEF6',
    card: '#ECEEF6',
    headerBg: 'linear-gradient(180deg, #DDE2F2 0%, #BCC4DF 52%, #D6DCF0 100%)',
    headerText: '#111827',
    headerBorder: '#9AA6C8',
    highlight: '#2E4F8F',
    highlightText: '#FFFFFF',
    highlightStrip: '#DCE2F2',
    success: '#15803D',
    successBg: '#DCFCE7',
    warn: '#B45309',
    warnBg: '#FEF3C7',
    error: '#B91C1C',
    errorBg: '#FEE2E2',
    infoBg: '#E3E8F6',
    text: '#111827',
    mutedText: '#1F2937',
    border: '#9AA6C8',
    inputBg: '#FFFFFF',
    inputBorder: '#7F8FA4',
    scanBg: '#F5E58E',
    scanBorder: '#7F8FA4',
    readonlyBg: '#F6F7FB',
    buttonBg: 'linear-gradient(180deg, #FFF7CC 0%, #F4DC82 55%, #E7C458 100%)',
    buttonText: '#111827',
    buttonBorder: '#9E8A4B',
    radius: '2px',
    controlRadius: '2px',
    fontFamily: "'Tahoma', 'Segoe UI', Arial, sans-serif",
    isClassic: true,
    isSignatureRf: true,
    isDark: false,
  },
};

const PROFILE_DIMENSIONS = {
  '8x40': { label: '8x40 (Wide Grid)', width: 460, minHeight: 310, gridDesc: '8 rows × 40 cols' },
  '16x20': { label: '16x20 (Standard RF)', width: 350, minHeight: 440, gridDesc: '16 rows × 20 cols' },
  MobGUI: { label: 'MobGUI (Fiori Mobile)', width: 390, minHeight: 480, gridDesc: 'Responsive Touch' },
};

function BarcodeIcon({ color = 'currentColor', size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <line x1="7" y1="8" x2="7" y2="16" />
      <line x1="11" y1="8" x2="11" y2="16" />
      <line x1="15" y1="8" x2="15" y2="16" />
      <line x1="17" y1="8" x2="17" y2="16" />
    </svg>
  );
}

function ScannerDeviceIcon({ color = 'currentColor', size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="2" width="12" height="20" rx="2" />
      <line x1="9" y1="6" x2="15" y2="6" />
      <line x1="10" y1="18" x2="14" y2="18" />
    </svg>
  );
}

function getFieldKey(field, idx) {
  return field?.id || field?.name || field?.key || `field_${idx}`;
}

function inferDemoScanValue(field) {
  if (field?.demoValue !== undefined && field?.demoValue !== '') return String(field.demoValue);
  if (field?.sampleValue !== undefined && field?.sampleValue !== '') return String(field.sampleValue);
  if (field?.barcodeDemo !== undefined && field?.barcodeDemo !== '') return String(field.barcodeDemo);
  if (field?.scanDemo !== undefined && field?.scanDemo !== '') return String(field.scanDemo);
  if (field?.defaultValue !== undefined && field?.defaultValue !== '') return String(field.defaultValue);

  const hint = `${field?.label || ''} ${field?.id || ''} ${field?.ddic || ''}`.toLowerCase();
  if (hint.includes('hu') || hint.includes('handling') || hint.includes('pallet')) return '8000492105';
  if (hint.includes('bin') || hint.includes('lgpla') || hint.includes('dest')) return '01-04-02-A';
  if (hint.includes('mat') || hint.includes('sku') || hint.includes('prod')) return 'MAT-440219';
  if (hint.includes('batch') || hint.includes('charg')) return 'B20261202A';
  if (hint.includes('to') || hint.includes('tanum') || hint.includes('wo') || hint.includes('order')) return '1000048291';
  if (hint.includes('qty') || hint.includes('menge')) return '24';
  if (hint.includes('deliv') || hint.includes('vbeln')) return '0080019284';
  return 'SCAN-904128';
}

function normalizeStatus(statusProp, fallbackType = 'info') {
  if (!statusProp) return null;
  if (typeof statusProp === 'string') {
    return { type: fallbackType, text: statusProp };
  }
  return {
    type: statusProp.type || fallbackType,
    text: statusProp.text || statusProp.message || '',
  };
}

function formatDdic(ddic) {
  if (!ddic) return '—';
  if (typeof ddic === 'string') return ddic;
  const parts = [ddic.table, ddic.field].filter(Boolean).join('-');
  const meta = [ddic.dataElement, ddic.type || ddic.domain].filter(Boolean).join(' · ');
  return [parts, meta].filter(Boolean).join(' ') || JSON.stringify(ddic);
}

export default function RfTerminalRenderer({
  rfDesign,
  sapTheme = 'horizon_morning',
  rfProfile = '16x20',
  meta = {},
}) {
  const theme = THEME_TOKENS[sapTheme] || THEME_TOKENS.horizon_morning;

  const screens = useMemo(() => {
    return Array.isArray(rfDesign?.screens) ? rfDesign.screens : [];
  }, [rfDesign]);

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [viewMode, setViewMode] = useState('flow'); // 'flow' | 'single'
  const [deviceShell, setDeviceShell] = useState('handheld'); // 'handheld' | 'canvas'
  const [activeProfile, setActiveProfile] = useState(rfProfile || '16x20');
  const [fieldValues, setFieldValues] = useState({});
  const [statusOverride, setStatusOverride] = useState(null);
  const [missingFields, setMissingFields] = useState({});
  const [exceptionOpen, setExceptionOpen] = useState(false);
  const [selectedException, setSelectedException] = useState(null);
  const [inspectorOpen, setInspectorOpen] = useState(true);

  useEffect(() => {
    if (rfProfile && PROFILE_DIMENSIONS[rfProfile]) {
      setActiveProfile(rfProfile);
    }
  }, [rfProfile]);

  // Reset state whenever rfDesign changes
  useEffect(() => {
    setCurrentStepIdx(0);
    setStatusOverride(null);
    setMissingFields({});
    setExceptionOpen(false);
    setSelectedException(null);

    const initialValues = {};
    const list = Array.isArray(rfDesign?.screens) ? rfDesign.screens : [];
    list.forEach((scr, sIdx) => {
      const fields = Array.isArray(scr?.fields) ? scr.fields : [];
      fields.forEach((f, fIdx) => {
        const key = `${sIdx}::${getFieldKey(f, fIdx)}`;
        if (f?.value !== undefined && f?.value !== null) {
          initialValues[key] = String(f.value);
        } else if (f?.defaultValue !== undefined && f?.defaultValue !== null) {
          initialValues[key] = String(f.defaultValue);
        } else if (f?.type === 'select' && Array.isArray(f.options) && f.options.length > 0) {
          const firstOpt = f.options[0];
          initialValues[key] = typeof firstOpt === 'string' ? firstOpt : String(firstOpt.value ?? firstOpt.label ?? '');
        } else {
          initialValues[key] = '';
        }
      });
    });
    setFieldValues(initialValues);
  }, [rfDesign]);

  if (!rfDesign || screens.length === 0) {
    return (
      <div
        style={{
          padding: '24px',
          borderRadius: theme.radius,
          backgroundColor: theme.bg,
          color: theme.text,
          border: `1px solid ${theme.border}`,
          fontFamily: theme.fontFamily,
          textAlign: 'center',
        }}
      >
        <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>
          No SAP RF Screen Flow Loaded
        </div>
        <div style={{ fontSize: '12px', color: theme.mutedText }}>
          Provide an <code>rfDesign</code> specification with at least one screen to preview the handheld terminal.
        </div>
      </div>
    );
  }

  const safeIdx = Math.min(Math.max(currentStepIdx, 0), screens.length - 1);
  const activeScreen = screens[safeIdx] || {};
  const activeFields = Array.isArray(activeScreen.fields) ? activeScreen.fields : [];
  const activeButtons =
    Array.isArray(activeScreen.buttons) && activeScreen.buttons.length > 0
      ? activeScreen.buttons
      : Array.isArray(activeScreen.functionKeys) && activeScreen.functionKeys.length > 0
      ? activeScreen.functionKeys
      : [
          ...(safeIdx > 0 ? [{ key: 'F1', label: 'Back', action: 'prev' }] : []),
          { key: 'F2', label: 'Clear', action: 'clear' },
          ...(Array.isArray(activeScreen.exceptionCodes) && activeScreen.exceptionCodes.length > 0
            ? [{ key: 'F3', label: 'Excep', action: 'exception' }]
            : []),
          {
            key: 'F4',
            label: safeIdx < screens.length - 1 ? 'Next' : 'Confirm',
            action: 'next',
          },
        ];

  const exceptionCodes = Array.isArray(activeScreen.exceptionCodes) ? activeScreen.exceptionCodes : [];
  const logicalTx =
    rfDesign.logicalTransaction ||
    rfDesign.transaction ||
    meta?.logicalTransaction ||
    'LM01';
  const dynpro = activeScreen.dynpro || activeScreen.screenNumber || `0${safeIdx + 1}00`;
  const profileSpec = PROFILE_DIMENSIONS[activeProfile] || PROFILE_DIMENSIONS['16x20'];

  const screenStatus =
    statusOverride ||
    normalizeStatus(activeScreen.statusMessage || activeScreen.status, activeScreen.statusType || 'info') || {
      type: 'info',
      text: `Ready — ${activeScreen.title || activeScreen.name || `Dynpro ${dynpro}`}`,
    };

  const getStatusStyle = (type) => {
    switch (type) {
      case 'success':
        return { bg: theme.successBg, border: theme.success, color: theme.success, prefix: '✓' };
      case 'warning':
        return { bg: theme.warnBg, border: theme.warn, color: theme.warn, prefix: '!' };
      case 'error':
        return { bg: theme.errorBg, border: theme.error, color: theme.error, prefix: '✕' };
      default:
        return { bg: theme.infoBg, border: theme.highlight, color: theme.isDark ? '#EAECEE' : theme.text, prefix: 'i' };
    }
  };

  const statusStyle = getStatusStyle(screenStatus.type);

  const handleStepChange = (idx) => {
    setCurrentStepIdx(idx);
    setStatusOverride(null);
    setMissingFields({});
    setExceptionOpen(false);
  };

  const handleFieldChange = (fieldKey, val, targetIdx = safeIdx) => {
    const compositeKey = `${targetIdx}::${fieldKey}`;
    setFieldValues((prev) => ({ ...prev, [compositeKey]: val }));
    if (missingFields[compositeKey]) {
      setMissingFields((prev) => {
        const next = { ...prev };
        delete next[compositeKey];
        return next;
      });
    }
  };

  const handleScanFill = (field, fieldKey, targetIdx = safeIdx) => {
    const demoVal = inferDemoScanValue(field);
    handleFieldChange(fieldKey, demoVal, targetIdx);
    setCurrentStepIdx(targetIdx);
    setStatusOverride({
      type: 'success',
      text: `Scanned ${field.label || fieldKey}: ${demoVal}`,
    });
  };

  const handleMenuOptionClick = (option, targetIdx = safeIdx) => {
    const targetScr = screens[targetIdx] || {};
    const targetFields = Array.isArray(targetScr.fields) ? targetScr.fields : [];
    const menuFieldIdx = targetFields.findIndex((f) => /menu/i.test(f?.label || f?.ddic || ''));
    if (menuFieldIdx >= 0) {
      const mKey = getFieldKey(targetFields[menuFieldIdx], menuFieldIdx);
      handleFieldChange(mKey, String(option?.code || ''), targetIdx);
    }
    const nextIdx = Math.min(targetIdx + 1, screens.length - 1);
    setCurrentStepIdx(nextIdx);
    setStatusOverride({
      type: 'success',
      text: `Selected ${option?.label || option?.code} → Step ${nextIdx + 1}`,
    });
  };

  const handleButtonAction = (btn, targetIdx = safeIdx) => {
    const action = (btn?.action || '').toLowerCase();
    const targetScr = screens[targetIdx] || {};
    const targetFields = Array.isArray(targetScr.fields) ? targetScr.fields : [];
    const targetEx = Array.isArray(targetScr.exceptionCodes) ? targetScr.exceptionCodes : [];
    setCurrentStepIdx(targetIdx);

    if (action === 'prev' || action === 'back') {
      if (targetIdx > 0) {
        handleStepChange(targetIdx - 1);
      } else {
        setStatusOverride({ type: 'info', text: 'Already at the first screen.' });
      }
      return;
    }

    if (action === 'clear') {
      const nextValues = { ...fieldValues };
      targetFields.forEach((f, fIdx) => {
        if ((f?.type || 'input') !== 'readonly') {
          nextValues[`${targetIdx}::${getFieldKey(f, fIdx)}`] = '';
        }
      });
      setFieldValues(nextValues);
      setMissingFields({});
      setExceptionOpen(false);
      setStatusOverride({ type: 'info', text: 'Editable inputs cleared on current screen.' });
      return;
    }

    if (action === 'exception' || action.startsWith('exception')) {
      if (targetEx.length === 0) {
        setStatusOverride({
          type: 'warning',
          text: 'No SAP exception codes configured for this dynpro.',
        });
      } else {
        setExceptionOpen((prev) => !prev);
      }
      return;
    }

    if (action === 'next' || action === 'next_step' || action === 'confirm_pick' || action === 'complete_wo' || action === 'submit' || action === 'save') {
      const missing = {};
      const missingLabels = [];
      targetFields.forEach((f, fIdx) => {
        const fType = f?.type || 'input';
        if (fType === 'readonly') return;
        if (f?.required) {
          const fKey = getFieldKey(f, fIdx);
          const compositeKey = `${targetIdx}::${fKey}`;
          const val = (fieldValues[compositeKey] ?? '').trim();
          if (!val) {
            missing[compositeKey] = true;
            missingLabels.push(f.label || fKey);
          }
        }
      });

      if (missingLabels.length > 0) {
        setMissingFields(missing);
        setStatusOverride({
          type: 'error',
          text: `Required field(s) missing: ${missingLabels.join(', ')}`,
        });
        return;
      }

      setMissingFields({});
      setExceptionOpen(false);
      if (targetIdx < screens.length - 1) {
        const nextIdx = targetIdx + 1;
        setCurrentStepIdx(nextIdx);
        setStatusOverride({
          type: 'success',
          text: `Verified → Advanced to ${screens[nextIdx]?.screenTitle || screens[nextIdx]?.title || `Screen ${nextIdx + 1}`}`,
        });
      } else {
        setStatusOverride({
          type: 'success',
          text: `Transaction ${logicalTx} confirmed & posted successfully.`,
        });
      }
      return;
    }

    // Custom / generic action fallback
    setStatusOverride({
      type: 'info',
      text: `Executed ${btn.key ? `${btn.key} ` : ''}${btn.label || action || 'action'}`,
    });
  };

  const handleSelectException = (ex) => {
    const code = typeof ex === 'string' ? ex : ex.code || ex.id || 'EXC';
    const desc = typeof ex === 'string' ? '' : ex.label || ex.description || '';
    setSelectedException(code);
    setExceptionOpen(false);
    setStatusOverride({
      type: 'warning',
      text: `Exception ${code}${desc ? ` (${desc})` : ''} recorded on ${dynpro}.`,
    });
  };

  const renderScreenContent = (screenObj = activeScreen, sIdx = safeIdx) => {
    const scrFields = Array.isArray(screenObj.fields) ? screenObj.fields : [];
    const scrMenus = Array.isArray(screenObj.menuOptions) ? screenObj.menuOptions : [];
    const scrEx = Array.isArray(screenObj.exceptionCodes) ? screenObj.exceptionCodes : [];
    const scrButtons =
      Array.isArray(screenObj.buttons) && screenObj.buttons.length > 0
        ? screenObj.buttons
        : Array.isArray(screenObj.functionKeys) && screenObj.functionKeys.length > 0
        ? screenObj.functionKeys
        : [
            ...(sIdx > 0 ? [{ key: 'F1', label: 'Back', action: 'prev' }] : []),
            { key: 'F2', label: 'Clear', action: 'clear' },
            ...(scrEx.length > 0 ? [{ key: 'F3', label: 'Excep', action: 'exception' }] : []),
            { key: 'F4', label: sIdx < screens.length - 1 ? 'Next' : 'Confirm', action: 'next' },
          ];
    const scrDynpro = screenObj.dynpro || screenObj.screenNumber || `0${sIdx + 1}00`;
    const scrTitle = screenObj.screenTitle || screenObj.title || screenObj.name || 'RF Screen';
    const scrStatus =
      (sIdx === safeIdx && statusOverride) ||
      normalizeStatus(screenObj.statusBanner || screenObj.statusMessage || screenObj.status, screenObj.statusBanner?.type || screenObj.statusType || 'info') || {
        type: 'info',
        text: `Ready — ${scrTitle}`,
      };
    const scrStatusStyle = getStatusStyle(scrStatus.type);

    return (
    <div
      onClick={() => setCurrentStepIdx(sIdx)}
      style={{
        width: '100%',
        backgroundColor: theme.card,
        color: theme.text,
        fontFamily: theme.fontFamily,
        borderRadius: deviceShell === 'handheld' ? (theme.isClassic ? '2px' : '12px') : theme.radius,
        border: sIdx === safeIdx && viewMode === 'flow' ? `2px solid ${theme.highlight}` : `1px solid ${theme.border}`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        minHeight: `${profileSpec.minHeight}px`,
        boxShadow:
          deviceShell === 'canvas' || theme.isSignatureRf
            ? '0 6px 20px rgba(15, 23, 42, 0.1)'
            : 'inset 0 1px 2px rgba(0, 0, 0, 0.08)',
      }}
    >
      {/* Classic SAP GUI Top Bar (Original SAP RF Signature) */}
      {theme.isSignatureRf && (
        <div
          style={{
            background: 'linear-gradient(180deg, #F6F8FC 0%, #E7ECF6 100%)',
            borderBottom: '1px solid #C2CAE0',
            padding: '4px 8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            fontSize: '11px',
            color: '#1F2937',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: '15px',
                height: '15px',
                borderRadius: '999px',
                backgroundColor: '#22A149',
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9.5px',
                fontWeight: 900,
              }}
            >
              ✓
            </span>
            <span
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #9AA6C8',
                padding: '1px 7px',
                minWidth: '72px',
                fontSize: '11px',
                fontFamily: 'monospace',
                color: '#111827',
              }}
            >
              /n{logicalTx}
            </span>
            <span style={{ color: '#64748B', fontSize: '10.5px' }}>System · Help</span>
          </div>
          <div
            style={{
              background: 'linear-gradient(180deg, #62589C 0%, #3F3772 100%)',
              color: '#E0E7FF',
              fontSize: '9px',
              fontWeight: 700,
              padding: '2px 7px',
              borderRadius: '2px',
              letterSpacing: '0.08em',
            }}
          >
            – □ ×
          </div>
        </div>
      )}

      {/* Real SAP RF Header Bar */}
      <div
        style={{
          background: theme.headerBg,
          color: theme.headerText,
          borderBottom: `1px solid ${theme.headerBorder}`,
          padding: theme.isSignatureRf ? '5px 10px' : theme.isClassic ? '6px 8px' : '9px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          fontSize: theme.isClassic ? '12px' : '12.5px',
          fontWeight: 700,
          letterSpacing: theme.isClassic ? '0.02em' : 'normal',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0 }}>
          {theme.isSignatureRf ? (
            <span style={{ fontWeight: 900, fontStyle: 'italic', fontSize: '13px', color: '#111827', flexShrink: 0 }}>
              SAP
            </span>
          ) : (
            <span
              style={{
                backgroundColor: theme.isClassic ? '#FFFFFF' : theme.highlightStrip,
                color: theme.isClassic ? '#003366' : theme.highlight,
                padding: theme.isClassic ? '1px 5px' : '2px 7px',
                borderRadius: theme.isClassic ? '0px' : '6px',
                fontSize: '11px',
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {logicalTx}
            </span>
          )}
          <span
            style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={scrTitle}
          >
            {scrTitle}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            fontWeight: 600,
            opacity: 0.9,
            flexShrink: 0,
          }}
        >
          <span>#{scrDynpro}</span>
          <span>•</span>
          <span>
            Step {sIdx + 1}/{screens.length}
          </span>
        </div>
      </div>

      {/* Status Banner */}
      <div
        style={{
          backgroundColor: scrStatusStyle.bg,
          borderBottom: `1px solid ${scrStatusStyle.border}`,
          color: scrStatusStyle.color,
          padding: theme.isClassic ? '5px 8px' : '7px 12px',
          fontSize: theme.isClassic ? '11.5px' : '12px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
        }}
      >
        <span
          style={{
            width: '16px',
            height: '16px',
            borderRadius: theme.isClassic ? '0px' : '999px',
            backgroundColor: scrStatusStyle.border,
            color: '#FFFFFF',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          {scrStatusStyle.prefix}
        </span>
        <span style={{ lineHeight: 1.3 }}>{scrStatus.text}</span>
      </div>

      {/* Fields & SAP Menu Options Body */}
      <div
        style={{
          flex: 1,
          padding: theme.isClassic ? '8px' : '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: theme.isClassic ? '7px' : '10px',
          backgroundColor: theme.isClassic ? theme.bg : 'transparent',
        }}
      >
        {scrMenus.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '230px', marginBottom: '4px' }}>
            {scrMenus.map((opt, mIdx) => {
              const isSelected = Boolean(opt?.selected);
              return (
                <button
                  key={`${opt?.code || mIdx}_${opt?.label || ''}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMenuOptionClick(opt, sIdx);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: theme.isSignatureRf ? '4px 10px' : '6px 10px',
                    fontSize: theme.isSignatureRf ? '11.5px' : '12px',
                    fontFamily: theme.fontFamily,
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    borderRadius: theme.controlRadius,
                    background: theme.isSignatureRf
                      ? theme.buttonBg
                      : isSelected
                      ? theme.highlightStrip
                      : theme.buttonBg,
                    color: theme.isSignatureRf ? theme.buttonText : isSelected ? theme.highlight : theme.text,
                    border: theme.isSignatureRf
                      ? `1px solid ${isSelected ? '#2E4F8F' : theme.buttonBorder}`
                      : `1px solid ${isSelected ? theme.highlight : theme.border}`,
                    boxShadow: isSelected && theme.isSignatureRf ? '0 0 0 1px #2E4F8F' : undefined,
                  }}
                >
                  {opt?.label || `${opt?.code || `0${mIdx + 1}`}`}
                </button>
              );
            })}
          </div>
        )}

        {scrFields.length === 0 && scrMenus.length === 0 && (
          <div style={{ fontSize: '12px', color: theme.mutedText, padding: '12px 0', textAlign: 'center' }}>
            No fields defined for Dynpro {scrDynpro}.
          </div>
        )}

        {scrFields.map((field, fIdx) => {
          const fKey = getFieldKey(field, fIdx);
          const compositeKey = `${sIdx}::${fKey}`;
          const fType = (field.type || 'input').toLowerCase();
          const val = fieldValues[compositeKey] ?? '';
          const isMissing = Boolean(missingFields[compositeKey]);
          const isScan = fType === 'scan';
          const isReadonly = fType === 'readonly';
          const isSelect = fType === 'select' || fType === 'dropdown';

          return (
            <div
              key={compositeKey}
              style={{
                display: 'flex',
                flexDirection: activeProfile === '8x40' ? 'row' : 'column',
                alignItems: activeProfile === '8x40' ? 'center' : 'stretch',
                gap: activeProfile === '8x40' ? '10px' : '4px',
              }}
            >
              <label
                htmlFor={compositeKey}
                style={{
                  fontSize: theme.isClassic ? '11.5px' : '11.5px',
                  fontWeight: 700,
                  color: isMissing ? theme.error : theme.mutedText,
                  minWidth: activeProfile === '8x40' ? '130px' : 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>
                  {field.label || fKey}
                  {field.required && !isReadonly ? (
                    <span style={{ color: theme.error, marginLeft: '3px' }}>*</span>
                  ) : null}
                </span>
                {isScan && activeProfile !== '8x40' && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: theme.highlight,
                      textTransform: 'uppercase',
                    }}
                  >
                    SCAN
                  </span>
                )}
              </label>

              {isReadonly ? (
                <div
                  id={compositeKey}
                  style={{
                    flex: 1,
                    padding: theme.isClassic ? '4px 6px' : '7px 10px',
                    backgroundColor: theme.readonlyBg,
                    border: `1px solid ${theme.border}`,
                    borderRadius: theme.controlRadius,
                    fontSize: theme.isClassic ? '12px' : '13px',
                    fontWeight: 600,
                    color: theme.text,
                  }}
                >
                  {val || field.placeholder || '—'}
                </div>
              ) : isSelect ? (
                <select
                  id={compositeKey}
                  value={val}
                  onChange={(e) => handleFieldChange(fKey, e.target.value, sIdx)}
                  style={{
                    flex: 1,
                    padding: theme.isClassic ? '4px 6px' : '7px 10px',
                    backgroundColor: theme.inputBg,
                    color: theme.text,
                    border: `1.5px solid ${isMissing ? theme.error : theme.inputBorder}`,
                    borderRadius: theme.controlRadius,
                    fontSize: theme.isClassic ? '12px' : '13px',
                    fontFamily: theme.fontFamily,
                    outline: 'none',
                  }}
                >
                  <option value="">-- Select --</option>
                  {(Array.isArray(field.options) ? field.options : []).map((opt, oIdx) => {
                    const optVal = typeof opt === 'string' ? opt : String(opt.value ?? opt.label ?? '');
                    const optLbl = typeof opt === 'string' ? opt : String(opt.label ?? opt.value ?? '');
                    return (
                      <option key={`${optVal}_${oIdx}`} value={optVal}>
                        {optLbl}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: isScan ? theme.scanBg : theme.inputBg,
                      border: `1.5px solid ${
                        isMissing ? theme.error : isScan ? theme.scanBorder : theme.inputBorder
                      }`,
                      borderRadius: theme.controlRadius,
                      padding: theme.isClassic ? '3px 6px' : '5px 9px',
                    }}
                  >
                    {isScan && (
                      <span style={{ display: 'inline-flex', flexShrink: 0 }} title="Barcode Scan Input">
                        <BarcodeIcon color={isMissing ? theme.error : theme.highlight} size={15} />
                      </span>
                    )}
                    <input
                      id={compositeKey}
                      type="text"
                      value={val}
                      onChange={(e) => handleFieldChange(fKey, e.target.value, sIdx)}
                      placeholder={field.placeholder || (isScan ? 'Scan barcode or type...' : 'Enter value...')}
                      style={{
                        width: '100%',
                        border: 'none',
                        outline: 'none',
                        backgroundColor: 'transparent',
                        color: theme.text,
                        fontSize: theme.isClassic ? '12px' : '13px',
                        fontFamily: theme.fontFamily,
                        fontWeight: isScan ? 600 : 400,
                      }}
                    />
                  </div>
                  {isScan && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleScanFill(field, fKey, sIdx);
                      }}
                      title="Simulate barcode scan"
                      style={{
                        padding: theme.isSignatureRf ? '4px 9px' : theme.isClassic ? '4px 7px' : '6px 9px',
                        fontSize: '11px',
                        fontWeight: 700,
                        fontFamily: theme.fontFamily,
                        background: theme.isSignatureRf ? theme.buttonBg : theme.highlight,
                        color: theme.isSignatureRf ? theme.buttonText : theme.highlightText,
                        border: theme.isSignatureRf
                          ? `1px solid ${theme.buttonBorder}`
                          : theme.isClassic
                          ? '1px solid #001F3F'
                          : 'none',
                        borderRadius: theme.controlRadius,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      ⚡ Scan
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Inline SAP Exception Code Picker */}
        {sIdx === safeIdx && exceptionOpen && scrEx.length > 0 && (
          <div
            style={{
              marginTop: '4px',
              padding: '8px 10px',
              backgroundColor: theme.warnBg,
              border: `1px solid ${theme.warn}`,
              borderRadius: theme.controlRadius,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
                fontSize: '11px',
                fontWeight: 700,
                color: theme.warn,
              }}
            >
              <span>SAP Exception Codes (Dynpro {dynpro})</span>
              <button
                type="button"
                onClick={() => setExceptionOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: theme.warn,
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '12px',
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {exceptionCodes.map((ex, eIdx) => {
                const code = typeof ex === 'string' ? ex : ex.code || ex.id || `EX${eIdx + 1}`;
                const desc = typeof ex === 'string' ? '' : ex.label || ex.description || '';
                const isSelected = selectedException === code;
                return (
                  <button
                    key={`${code}_${eIdx}`}
                    type="button"
                    onClick={() => handleSelectException(ex)}
                    style={{
                      padding: '4px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      fontFamily: theme.fontFamily,
                      borderRadius: theme.controlRadius,
                      cursor: 'pointer',
                      backgroundColor: isSelected ? theme.warn : theme.card,
                      color: isSelected ? '#FFFFFF' : theme.text,
                      border: `1px solid ${theme.warn}`,
                    }}
                  >
                    {code}
                    {desc ? ` — ${desc}` : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Interactive F1-F4 Pushbuttons */}
      <div
        style={{
          padding: theme.isSignatureRf ? '8px 10px' : theme.isClassic ? '6px 8px' : '10px 12px',
          borderTop: `1px solid ${theme.border}`,
          backgroundColor: theme.isSignatureRf ? '#ECEEF6' : theme.isClassic ? '#D8E0E8' : theme.headerBg,
          display: theme.isSignatureRf ? 'flex' : 'grid',
          flexWrap: theme.isSignatureRf ? 'wrap' : undefined,
          gridTemplateColumns: theme.isSignatureRf
            ? undefined
            : `repeat(${Math.min(Math.max(scrButtons.length, 1), 4)}, minmax(0, 1fr))`,
          gap: '6px',
        }}
      >
        {scrButtons.slice(0, 4).map((btn, bIdx) => {
          const isPrimary = (btn.action || '').toLowerCase() === 'next';
          const isClassic = theme.isClassic;
          return (
            <button
              key={`${btn.key || bIdx}_${btn.label || ''}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleButtonAction(btn, sIdx);
              }}
              style={{
                padding: theme.isSignatureRf ? '4px 10px' : isClassic ? '6px 4px' : '8px 6px',
                fontFamily: theme.fontFamily,
                fontSize: theme.isSignatureRf ? '11.5px' : isClassic ? '11px' : '12px',
                fontWeight: theme.isSignatureRf ? 500 : 700,
                cursor: 'pointer',
                borderRadius: theme.controlRadius,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                background: theme.isSignatureRf
                  ? theme.buttonBg
                  : isClassic
                  ? theme.buttonBg
                  : isPrimary
                  ? theme.highlight
                  : theme.buttonBg,
                color: theme.isSignatureRf
                  ? theme.buttonText
                  : isClassic
                  ? theme.buttonText
                  : isPrimary
                  ? theme.highlightText
                  : theme.buttonText,
                border: theme.isSignatureRf
                  ? `1px solid ${theme.buttonBorder}`
                  : isClassic
                  ? 'none'
                  : `1px solid ${isPrimary ? theme.highlight : theme.buttonBorder}`,
                boxShadow: theme.isSignatureRf ? 'inset 0 1px 0 rgba(255,255,255,0.75)' : undefined,
                borderTop: !theme.isSignatureRf && isClassic ? '2px solid #FFFFFF' : undefined,
                borderLeft: !theme.isSignatureRf && isClassic ? '2px solid #FFFFFF' : undefined,
                borderRight: !theme.isSignatureRf && isClassic ? '2px solid #4B5563' : undefined,
                borderBottom: !theme.isSignatureRf && isClassic ? '2px solid #4B5563' : undefined,
              }}
            >
              {btn.key ? (
                <span style={{ opacity: theme.isSignatureRf ? 0.95 : 0.78, fontSize: theme.isSignatureRf ? '11px' : '10px', fontWeight: theme.isSignatureRf ? 600 : 800 }}>{btn.key}</span>
              ) : null}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {btn.label || btn.text || btn.action || 'Action'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        padding: '16px',
        backgroundColor: theme.bg,
        color: theme.text,
        borderRadius: '12px',
        border: `1px solid ${theme.border}`,
        fontFamily: theme.fontFamily,
      }}
    >
      {/* Top Controls Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          paddingBottom: '10px',
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Flow vs Single Screen Toggle */}
          <div
            style={{
              display: 'inline-flex',
              padding: '2px',
              backgroundColor: theme.isDark ? '#12171C' : '#E2E8F0',
              borderRadius: '8px',
              border: `1px solid ${theme.border}`,
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('flow')}
              style={{
                padding: '5px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                backgroundColor: viewMode === 'flow' ? theme.highlight : 'transparent',
                color: viewMode === 'flow' ? theme.highlightText : theme.text,
              }}
            >
              Side-by-Side Flow ({screens.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('single')}
              style={{
                padding: '5px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                backgroundColor: viewMode === 'single' ? theme.highlight : 'transparent',
                color: viewMode === 'single' ? theme.highlightText : theme.text,
              }}
            >
              Single Screen
            </button>
          </div>

          {/* Device Shell Toggle */}
          <div
            style={{
              display: 'inline-flex',
              padding: '2px',
              backgroundColor: theme.isDark ? '#12171C' : '#E2E8F0',
              borderRadius: '8px',
              border: `1px solid ${theme.border}`,
            }}
          >
            <button
              type="button"
              onClick={() => setDeviceShell('handheld')}
              style={{
                padding: '5px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                backgroundColor: deviceShell === 'handheld' ? theme.highlight : 'transparent',
                color: deviceShell === 'handheld' ? theme.highlightText : theme.text,
              }}
            >
              <ScannerDeviceIcon size={13} />
              Handheld Scanner Frame
            </button>
            <button
              type="button"
              onClick={() => setDeviceShell('canvas')}
              style={{
                padding: '5px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                backgroundColor: deviceShell === 'canvas' ? theme.highlight : 'transparent',
                color: deviceShell === 'canvas' ? theme.highlightText : theme.text,
              }}
            >
              Clean Screen Canvas
            </button>
          </div>
        </div>

        {/* Display Profile Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: theme.mutedText }}>
            Display Profile:
          </span>
          {(['8x40', '16x20', 'MobGUI']).map((prof) => {
            const active = activeProfile === prof;
            return (
              <button
                key={prof}
                type="button"
                onClick={() => setActiveProfile(prof)}
                style={{
                  padding: '4px 8px',
                  fontSize: '11px',
                  fontWeight: 700,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  backgroundColor: active ? theme.highlightStrip : 'transparent',
                  color: active ? theme.highlight : theme.mutedText,
                  border: `1px solid ${active ? theme.highlight : theme.border}`,
                }}
              >
                {prof}
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-screen Step Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
        {screens.map((scr, idx) => {
          const isActive = idx === safeIdx;
          const label = scr.title || scr.stepTitle || scr.name || `Dynpro ${scr.dynpro || `0${idx + 1}00`}`;
          return (
            <button
              key={`${scr.id || idx}_${label}`}
              type="button"
              onClick={() => handleStepChange(idx)}
              style={{
                padding: '5px 11px',
                fontSize: '11.5px',
                fontWeight: isActive ? 700 : 600,
                borderRadius: '999px',
                cursor: 'pointer',
                backgroundColor: isActive ? theme.highlight : theme.card,
                color: isActive ? theme.highlightText : theme.text,
                border: `1px solid ${isActive ? theme.highlight : theme.border}`,
                transition: 'all 0.15s ease',
              }}
            >
              {idx + 1}. {label}
            </button>
          );
        })}
      </div>

      {/* Main Layout: Side-by-Side Sequence OR Single Terminal + Collapsible DDIC Inspector */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {viewMode === 'flow' ? (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '4px 2px 10px 2px',
            }}
          >
            {screens.map((scr, idx) => (
              <React.Fragment key={`${scr.id || idx}_flow`}>
                <div
                  style={{
                    width: '275px',
                    minWidth: '255px',
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '11px',
                      fontWeight: 700,
                      color: idx === safeIdx ? theme.highlight : theme.mutedText,
                      padding: '0 2px',
                    }}
                  >
                    <span>Step {idx + 1}: {scr.screenTitle || scr.title || `Dynpro ${scr.dynpro || ''}`}</span>
                    <span>#{scr.dynpro || `0${idx + 1}00`}</span>
                  </div>
                  {renderScreenContent(scr, idx)}
                </div>
                {idx < screens.length - 1 && (
                  <div
                    style={{
                      alignSelf: 'center',
                      fontSize: '18px',
                      fontWeight: 800,
                      color: theme.highlight,
                      padding: '0 2px',
                      flexShrink: 0,
                      userSelect: 'none',
                    }}
                    title="Next screen in sequence"
                  >
                    →
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: '18px',
          }}
        >
        {/* Terminal Preview */}
        <div
          style={{
            width: '100%',
            maxWidth: `${profileSpec.width + (deviceShell === 'handheld' ? 32 : 0)}px`,
            flexShrink: 0,
          }}
        >
          {deviceShell === 'handheld' && !theme.isSignatureRf ? (
            <div
              style={{
                background: 'linear-gradient(160deg, #272D35 0%, #15191E 100%)',
                borderRadius: '26px',
                padding: '14px 14px 18px 14px',
                border: '2px solid #3A424D',
                boxShadow: '0 18px 36px rgba(0, 0, 0, 0.35), inset 0 1px 1px rgba(255,255,255,0.12)',
              }}
            >
              {/* Scanner Bezel Top */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 6px 10px 6px',
                  color: '#9CA3AF',
                  fontSize: '10px',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <span
                    style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '999px',
                      backgroundColor: '#22C55E',
                      boxShadow: '0 0 6px #22C55E',
                    }}
                  />
                  SAP RF SCANNER
                </span>
                <span>{profileSpec.gridDesc}</span>
              </div>

              {renderScreenContent()}

              {/* Physical Trigger / Keypad Hint */}
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                }}
              >
                <span
                  style={{
                    width: '48px',
                    height: '6px',
                    borderRadius: '999px',
                    backgroundColor: '#374151',
                  }}
                />
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '999px',
                    border: '2px solid #4B5563',
                    backgroundColor: '#1F2937',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#F59E0B',
                    fontSize: '10px',
                    fontWeight: 800,
                  }}
                  title="Hardware Scan Trigger"
                >
                  ⚡
                </span>
                <span
                  style={{
                    width: '48px',
                    height: '6px',
                    borderRadius: '999px',
                    backgroundColor: '#374151',
                  }}
                />
              </div>
            </div>
          ) : (
            renderScreenContent(activeScreen, safeIdx)
          )}
        </div>
        </div>
        )}

        {/* Collapsible DDIC & Flow Inspector */}
        <div
          style={{
            flex: '1 1 280px',
            minWidth: '260px',
            backgroundColor: theme.card,
            border: `1px solid ${theme.border}`,
            borderRadius: theme.radius,
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={() => setInspectorOpen((prev) => !prev)}
            style={{
              width: '100%',
              padding: '10px 14px',
              backgroundColor: theme.isDark ? '#242C35' : '#F8FAFC',
              color: theme.text,
              border: 'none',
              borderBottom: inspectorOpen ? `1px solid ${theme.border}` : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              fontFamily: theme.fontFamily,
              fontSize: '12.5px',
              fontWeight: 700,
            }}
          >
            <span>DDIC &amp; Flow Inspector</span>
            <span style={{ fontSize: '11px', color: theme.mutedText }}>
              {inspectorOpen ? 'Hide ▲' : 'Show ▼'}
            </span>
          </button>

          {inspectorOpen && (
            <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Screen Metadata */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '8px',
                  fontSize: '11.5px',
                }}
              >
                <div
                  style={{
                    padding: '7px 9px',
                    backgroundColor: theme.readonlyBg,
                    borderRadius: theme.controlRadius,
                    border: `1px solid ${theme.border}`,
                  }}
                >
                  <div style={{ color: theme.mutedText, fontSize: '10px', fontWeight: 700 }}>
                    LOGICAL TX
                  </div>
                  <div style={{ fontWeight: 700 }}>{logicalTx}</div>
                </div>
                <div
                  style={{
                    padding: '7px 9px',
                    backgroundColor: theme.readonlyBg,
                    borderRadius: theme.controlRadius,
                    border: `1px solid ${theme.border}`,
                  }}
                >
                  <div style={{ color: theme.mutedText, fontSize: '10px', fontWeight: 700 }}>
                    DYNPRO / THEME
                  </div>
                  <div style={{ fontWeight: 700 }}>
                    {dynpro} · {theme.id}
                  </div>
                </div>
              </div>

              {/* Validation Hint */}
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: theme.mutedText,
                    marginBottom: '4px',
                    textTransform: 'uppercase',
                  }}
                >
                  Validation Hint
                </div>
                <div
                  style={{
                    padding: '8px 10px',
                    fontSize: '12px',
                    lineHeight: 1.45,
                    backgroundColor: theme.highlightStrip,
                    color: theme.text,
                    borderLeft: `3px solid ${theme.highlight}`,
                    borderRadius: theme.controlRadius,
                  }}
                >
                  {activeScreen.validationHint ||
                    'Verify scanned barcode/field values against SAP EWM/WM master data before advancing.'}
                </div>
              </div>

              {/* DDIC Technical Field Bindings */}
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: theme.mutedText,
                    marginBottom: '6px',
                    textTransform: 'uppercase',
                  }}
                >
                  DDIC Field Bindings ({activeFields.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {activeFields.map((f, idx) => {
                    const fKey = getFieldKey(f, idx);
                    return (
                      <div
                        key={`ddic_${fKey}_${idx}`}
                        style={{
                          padding: '7px 9px',
                          border: `1px solid ${theme.border}`,
                          borderRadius: theme.controlRadius,
                          fontSize: '11.5px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontWeight: 700 }}>{f.label || fKey}</span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              color: theme.highlight,
                              textTransform: 'uppercase',
                            }}
                          >
                            {f.type || 'input'}
                            {f.required ? ' · REQ' : ''}
                          </span>
                        </div>
                        <div
                          style={{
                            fontFamily: "'Courier New', Courier, monospace",
                            fontSize: '11px',
                            color: theme.mutedText,
                          }}
                        >
                          {formatDdic(f.ddic)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
