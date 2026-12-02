import React, { useState, useMemo, useEffect, useCallback } from "react";

/**
 * SAP Fiori & Web Design Theme Palettes
 * Supports: horizon_morning, horizon_evening, quartz_light, belize,
 * and itsmobile_classic (falls back to Horizon Morning palette for web).
 */
const THEME_PALETTES = {
  horizon_morning: {
    id: "horizon_morning",
    label: "Horizon Morning",
    isDark: false,
    canvasBg: "#f5f6f7",
    surfaceBg: "#ffffff",
    surfaceAltBg: "#f9fafb",
    shellBg: "#ffffff",
    shellText: "#1d2d3e",
    shellBorder: "#e5e9ed",
    shellLogoBg: "#0070f2",
    shellLogoText: "#ffffff",
    textPrimary: "#1d2d3e",
    textSecondary: "#556b82",
    textMuted: "#758ca3",
    border: "#d9e0e6",
    borderLight: "#ebeef1",
    primary: "#0070f2",
    primaryHover: "#005fd1",
    primaryText: "#ffffff",
    primarySoftBg: "#ebf5ff",
    primarySoftText: "#0057d2",
    inputBg: "#ffffff",
    inputBorder: "#89919a",
    rowHover: "#f5f8fc",
    rowSelected: "#e8f2ff",
    shadow: "0 2px 8px rgba(29, 45, 62, 0.08), 0 0 1px rgba(29, 45, 62, 0.14)",
    cardRadius: "12px",
    tones: {
      informative: { bg: "#ebf5ff", text: "#0057d2", border: "#b8dcff" },
      positive: { bg: "#e8f8ee", text: "#18794e", border: "#a6e3be" },
      critical: { bg: "#fff5e5", text: "#b45309", border: "#fcd38d" },
      negative: { bg: "#fdecec", text: "#c62828", border: "#f7b5b5" },
      neutral: { bg: "#f0f2f4", text: "#475569", border: "#d5dce2" },
    },
  },
  horizon_evening: {
    id: "horizon_evening",
    label: "Horizon Evening",
    isDark: true,
    canvasBg: "#12171c",
    surfaceBg: "#1d232a",
    surfaceAltBg: "#242c35",
    shellBg: "#161b20",
    shellText: "#eaecee",
    shellBorder: "#2b343e",
    shellLogoBg: "#4db1ff",
    shellLogoText: "#0b131b",
    textPrimary: "#eaecee",
    textSecondary: "#a9b4be",
    textMuted: "#7d8b99",
    border: "#2e3742",
    borderLight: "#252d36",
    primary: "#4db1ff",
    primaryHover: "#75c3ff",
    primaryText: "#0b131b",
    primarySoftBg: "rgba(77, 177, 255, 0.15)",
    primarySoftText: "#7ec8ff",
    inputBg: "#161b20",
    inputBorder: "#44505e",
    rowHover: "#242c36",
    rowSelected: "rgba(77, 177, 255, 0.16)",
    shadow: "0 4px 14px rgba(0, 0, 0, 0.42), 0 0 1px rgba(255, 255, 255, 0.08)",
    cardRadius: "12px",
    tones: {
      informative: { bg: "rgba(77, 177, 255, 0.16)", text: "#7ec8ff", border: "rgba(77, 177, 255, 0.35)" },
      positive: { bg: "rgba(54, 211, 153, 0.15)", text: "#6ee7b7", border: "rgba(54, 211, 153, 0.35)" },
      critical: { bg: "rgba(251, 191, 36, 0.16)", text: "#fcd34d", border: "rgba(251, 191, 36, 0.35)" },
      negative: { bg: "rgba(248, 113, 113, 0.16)", text: "#fca5a5", border: "rgba(248, 113, 113, 0.35)" },
      neutral: { bg: "rgba(148, 163, 184, 0.15)", text: "#cbd5e1", border: "rgba(148, 163, 184, 0.3)" },
    },
  },
  quartz_light: {
    id: "quartz_light",
    label: "Quartz Light",
    isDark: false,
    canvasBg: "#f7f7f7",
    surfaceBg: "#ffffff",
    surfaceAltBg: "#fafafa",
    shellBg: "#354a5f",
    shellText: "#ffffff",
    shellBorder: "#2c3e50",
    shellLogoBg: "#0a6ed1",
    shellLogoText: "#ffffff",
    textPrimary: "#32363a",
    textSecondary: "#6a6d70",
    textMuted: "#89919a",
    border: "#d9d9d9",
    borderLight: "#ededed",
    primary: "#0a6ed1",
    primaryHover: "#085caf",
    primaryText: "#ffffff",
    primarySoftBg: "#ebf3fa",
    primarySoftText: "#0a6ed1",
    inputBg: "#ffffff",
    inputBorder: "#89919a",
    rowHover: "#f5f7f9",
    rowSelected: "#e5f0fa",
    shadow: "0 1px 4px rgba(0, 0, 0, 0.08)",
    cardRadius: "6px",
    tones: {
      informative: { bg: "#ebf3fa", text: "#0a6ed1", border: "#b3d4f5" },
      positive: { bg: "#eaf7ef", text: "#107e3e", border: "#a3dfb9" },
      critical: { bg: "#fef3e6", text: "#e9730c", border: "#f9cb9c" },
      negative: { bg: "#fdeaea", text: "#bb0000", border: "#f5b5b5" },
      neutral: { bg: "#eff1f2", text: "#51555a", border: "#d4d7da" },
    },
  },
  belize: {
    id: "belize",
    label: "SAP Belize",
    isDark: false,
    canvasBg: "#eff4f9",
    surfaceBg: "#ffffff",
    surfaceAltBg: "#f7fafd",
    shellBg: "#2f3c48",
    shellText: "#ffffff",
    shellBorder: "#232d36",
    shellLogoBg: "#427cac",
    shellLogoText: "#ffffff",
    textPrimary: "#333333",
    textSecondary: "#5e696e",
    textMuted: "#7e8a90",
    border: "#cddbe6",
    borderLight: "#e4ecf3",
    primary: "#0070b1",
    primaryHover: "#005a8e",
    primaryText: "#ffffff",
    primarySoftBg: "#e6f2fa",
    primarySoftText: "#0067a5",
    inputBg: "#ffffff",
    inputBorder: "#8c9ba5",
    rowHover: "#f0f6fb",
    rowSelected: "#dfeef9",
    shadow: "0 1px 4px rgba(47, 60, 72, 0.1)",
    cardRadius: "4px",
    tones: {
      informative: { bg: "#e6f2fa", text: "#0067a5", border: "#aad3ee" },
      positive: { bg: "#e8f5e9", text: "#2b7c2b", border: "#a5d6a7" },
      critical: { bg: "#fff4e5", text: "#c86400", border: "#ffcc80" },
      negative: { bg: "#ffebee", text: "#c62828", border: "#ef9a9a" },
      neutral: { bg: "#edf1f5", text: "#4f5b66", border: "#cfd8e0" },
    },
  },
};

function getThemePalette(sapTheme) {
  if (sapTheme === "itsmobile_classic" || !THEME_PALETTES[sapTheme]) {
    return THEME_PALETTES.horizon_morning;
  }
  return THEME_PALETTES[sapTheme];
}

function normalizeTone(tone) {
  const t = String(tone || "").toLowerCase().trim();
  if (["positive", "success", "good", "approved", "completed", "active", "ok", "healthy"].includes(t)) {
    return "positive";
  }
  if (["critical", "warning", "warn", "pending", "in progress", "review", "delayed"].includes(t)) {
    return "critical";
  }
  if (["negative", "error", "danger", "bad", "blocked", "rejected", "failed", "overdue"].includes(t)) {
    return "negative";
  }
  if (["informative", "info", "blue", "open", "new", "draft"].includes(t)) {
    return "informative";
  }
  return "neutral";
}

function inferToneFromText(value) {
  if (value === null || value === undefined) return "neutral";
  const str = String(value).toLowerCase().trim();
  if (/^(approved|completed|active|available|posted|released|passed|paid|shipped|delivered|in stock|ok|success|confirmed)$/.test(str)) {
    return "positive";
  }
  if (/^(pending|in progress|processing|review|warning|partial|low stock|delayed|on hold|awaiting)$/.test(str)) {
    return "critical";
  }
  if (/^(blocked|error|failed|rejected|cancelled|canceled|overdue|critical|out of stock|locked|expired)$/.test(str)) {
    return "negative";
  }
  if (/^(open|new|draft|scheduled|info|informative|submitted|assigned)$/.test(str)) {
    return "informative";
  }
  return null;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildStandaloneHtml(design, palette) {
  const title = design.appTitle || "SAP Fiori Application";
  const subtitle = design.subtitle || "";
  const navTabs = Array.isArray(design.navTabs) ? design.navTabs : [];
  const kpis = Array.isArray(design.kpis) ? design.kpis : [];
  const filterFields = Array.isArray(design.filterFields) ? design.filterFields : [];
  const primaryActions = Array.isArray(design.primaryActions) ? design.primaryActions : [];
  const sections = Array.isArray(design.sections) ? design.sections : [];

  const renderSectionHtml = (sec) => {
    const type = sec.type || sec.kind || "cards";
    const secTitle = sec.title ? `<h2 class="sec-title">${escapeHtml(sec.title)}</h2>` : "";
    const secDesc = sec.description ? `<p class="sec-desc">${escapeHtml(sec.description)}</p>` : "";

    if (type === "table") {
      const cols = Array.isArray(sec.columns) ? sec.columns : [];
      const rows = Array.isArray(sec.rows) ? sec.rows : [];
      const ths = cols
        .map((c) => `<th>${escapeHtml(typeof c === "string" ? c : c.label || c.key || "")}</th>`)
        .join("");
      const trs = rows
        .map((row) => {
          const cells = cols.map((c, idx) => {
            const key = typeof c === "string" ? c : c.key || c.label;
            const raw = Array.isArray(row) ? row[idx] : row?.[key] ?? "";
            const val = typeof raw === "object" && raw !== null ? raw.text ?? raw.label ?? JSON.stringify(raw) : raw;
            return `<td>${escapeHtml(val)}</td>`;
          });
          return `<tr>${cells.join("")}</tr>`;
        })
        .join("");
      return `<section class="card">${secTitle}${secDesc}<div class="table-wrap"><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div></section>`;
    }

    if (type === "form") {
      const fields = Array.isArray(sec.fields) ? sec.fields : [];
      const fieldsHtml = fields
        .map((f) => {
          const label = escapeHtml(f.label || f.name || "Field");
          const val = escapeHtml(f.value ?? f.defaultValue ?? "");
          const placeholder = escapeHtml(f.placeholder || "");
          return `<div class="form-field"><label>${label}</label><input type="text" value="${val}" placeholder="${placeholder}" /></div>`;
        })
        .join("");
      return `<section class="card">${secTitle}${secDesc}<div class="form-grid">${fieldsHtml}</div></section>`;
    }

    if (type === "cards") {
      const cards = Array.isArray(sec.cards) ? sec.cards : [];
      const cardsHtml = cards
        .map((c) => {
          const cTitle = escapeHtml(c.title || "");
          const cSub = c.subtitle ? `<div class="muted">${escapeHtml(c.subtitle)}</div>` : "";
          const cBody = c.description || c.body ? `<p>${escapeHtml(c.description || c.body)}</p>` : "";
          return `<div class="mini-card"><h3>${cTitle}</h3>${cSub}${cBody}</div>`;
        })
        .join("");
      return `<section class="card">${secTitle}${secDesc}<div class="cards-grid">${cardsHtml}</div></section>`;
    }

    if (type === "split") {
      const items = Array.isArray(sec.items) ? sec.items : [];
      const listHtml = items
        .map((it) => `<div class="split-item"><strong>${escapeHtml(it.title || it.label || "")}</strong><div class="muted">${escapeHtml(it.subtitle || "")}</div></div>`)
        .join("");
      return `<section class="card">${secTitle}${secDesc}<div class="split-list">${listHtml}</div></section>`;
    }

    return "";
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "72", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: ${palette.canvasBg};
      color: ${palette.textPrimary};
      line-height: 1.5;
    }
    .shell {
      background: ${palette.shellBg};
      color: ${palette.shellText};
      border-bottom: 1px solid ${palette.shellBorder};
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .shell-title { font-size: 16px; font-weight: 700; }
    .tabs { display: flex; gap: 8px; flex-wrap: wrap; }
    .tab { padding: 6px 12px; border-radius: 6px; font-size: 13px; font-weight: 600; background: ${palette.primarySoftBg}; color: ${palette.primarySoftText}; }
    .container { max-width: 1280px; margin: 0 auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 16px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
    .kpi { background: ${palette.surfaceBg}; border: 1px solid ${palette.border}; border-radius: ${palette.cardRadius}; padding: 14px 16px; box-shadow: ${palette.shadow}; }
    .kpi-label { font-size: 12px; color: ${palette.textSecondary}; font-weight: 600; }
    .kpi-val { font-size: 24px; font-weight: 700; margin-top: 4px; }
    .toolbar { background: ${palette.surfaceBg}; border: 1px solid ${palette.border}; border-radius: ${palette.cardRadius}; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    .btn { background: ${palette.primary}; color: ${palette.primaryText}; border: none; border-radius: 8px; padding: 8px 14px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .card { background: ${palette.surfaceBg}; border: 1px solid ${palette.border}; border-radius: ${palette.cardRadius}; padding: 18px; box-shadow: ${palette.shadow}; }
    .sec-title { margin: 0 0 6px; font-size: 16px; }
    .sec-desc { margin: 0 0 14px; font-size: 13px; color: ${palette.textSecondary}; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid ${palette.borderLight}; }
    th { color: ${palette.textSecondary}; font-weight: 600; background: ${palette.surfaceAltBg}; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .form-field label { display: block; font-size: 12px; font-weight: 600; color: ${palette.textSecondary}; margin-bottom: 4px; }
    .form-field input { width: 100%; padding: 8px 10px; border: 1px solid ${palette.inputBorder}; border-radius: 6px; background: ${palette.inputBg}; color: ${palette.textPrimary}; }
    .cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .mini-card { border: 1px solid ${palette.borderLight}; background: ${palette.surfaceAltBg}; border-radius: 8px; padding: 14px; }
    .mini-card h3 { margin: 0 0 4px; font-size: 14px; }
    .muted { font-size: 12px; color: ${palette.textSecondary}; }
    .split-item { padding: 10px 0; border-bottom: 1px solid ${palette.borderLight}; }
  </style>
</head>
<body>
  <header class="shell">
    <div>
      <div class="shell-title">${escapeHtml(title)}</div>
      ${subtitle ? `<div class="muted">${escapeHtml(subtitle)}</div>` : ""}
    </div>
    <div class="tabs">
      ${navTabs.map((t) => `<span class="tab">${escapeHtml(typeof t === "string" ? t : t.label || t.name || "")}</span>`).join("")}
    </div>
  </header>
  <main class="container">
    ${kpis.length ? `<div class="kpi-grid">${kpis.map((k) => `<div class="kpi"><div class="kpi-label">${escapeHtml(k.label || k.title || "")}</div><div class="kpi-val">${escapeHtml(k.value ?? "")}</div></div>`).join("")}</div>` : ""}
    ${(filterFields.length || primaryActions.length) ? `<div class="toolbar"><div class="muted">${filterFields.map((f) => escapeHtml(f.label || f.name || "")).join(" · ")}</div><div>${primaryActions.map((a) => `<button class="btn">${escapeHtml(typeof a === "string" ? a : a.label || "Action")}</button>`).join(" ")}</div></div>` : ""}
    ${sections.map(renderSectionHtml).join("\n")}
  </main>
</body>
</html>`;
}

export default function WebDesignRenderer({
  webDesign,
  sapTheme = "horizon_morning",
  meta = {},
}) {
  const palette = useMemo(() => getThemePalette(sapTheme), [sapTheme]);
  const design = webDesign && typeof webDesign === "object" ? webDesign : {};

  // Top external toolbar state
  const [viewport, setViewport] = useState("desktop"); // 'desktop' | 'mobile'
  const [copiedJson, setCopiedJson] = useState(false);

  // Normalized top-level properties
  const appTitle = design.appTitle || design.title || "SAP Fiori Horizon App";
  const subtitle = design.subtitle || meta?.subtitle || "";
  const navTabs = useMemo(() => {
    const raw = Array.isArray(design.navTabs) ? design.navTabs : [];
    return raw.map((tab, idx) =>
      typeof tab === "string"
        ? { id: tab, label: tab }
        : { id: tab.id || tab.label || `tab-${idx}`, label: tab.label || tab.name || `Tab ${idx + 1}`, badge: tab.badge }
    );
  }, [design.navTabs]);

  const [activeTab, setActiveTab] = useState(() => navTabs[0]?.id || "");
  useEffect(() => {
    if (navTabs.length && !navTabs.some((t) => t.id === activeTab)) {
      setActiveTab(navTabs[0].id);
    }
  }, [navTabs, activeTab]);

  const kpis = Array.isArray(design.kpis) ? design.kpis : [];
  const filterFields = useMemo(() => {
    const raw = Array.isArray(design.filterFields) ? design.filterFields : [];
    return raw.map((f, idx) => {
      const options = (Array.isArray(f.options) ? f.options : ["All"]).map((opt) =>
        typeof opt === "string" ? { label: opt, value: opt } : { label: opt.label ?? opt.value ?? "", value: opt.value ?? opt.label ?? "" }
      );
      return {
        id: f.id || f.name || f.label || `filter-${idx}`,
        label: f.label || f.name || `Filter ${idx + 1}`,
        options,
        defaultValue: f.defaultValue ?? f.value ?? options[0]?.value ?? "All",
      };
    });
  }, [design.filterFields]);

  const [filterValues, setFilterValues] = useState({});
  useEffect(() => {
    const initial = {};
    filterFields.forEach((f) => {
      initial[f.id] = f.defaultValue;
    });
    setFilterValues(initial);
  }, [filterFields]);

  const primaryActions = useMemo(() => {
    const raw = Array.isArray(design.primaryActions) ? design.primaryActions : [];
    return raw.map((a, idx) =>
      typeof a === "string"
        ? { id: `act-${idx}`, label: a, primary: idx === 0 }
        : {
            id: a.id || `act-${idx}`,
            label: a.label || a.title || "Action",
            primary: a.primary ?? a.variant === "primary" ?? a.emphasized ?? idx === 0,
            tone: a.tone,
          }
    );
  }, [design.primaryActions]);

  const sections = Array.isArray(design.sections) ? design.sections : [];

  // In-frame toast feedback
  const [toast, setToast] = useState(null);
  const triggerToast = useCallback((message, tone = "informative") => {
    const id = Date.now();
    setToast({ id, message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Table search & sort state keyed by section index
  const [tableSearch, setTableSearch] = useState({});
  const [tableSort, setTableSort] = useState({});

  // Form values state keyed by `${secIdx}:${fieldKey}`
  const [formState, setFormState] = useState({});

  // Split view selected item index keyed by section index
  const [splitSelected, setSplitSelected] = useState({});

  // User avatar pill
  const userName = design.user?.name || meta?.userName || "Alex Morgan";
  const userRole = design.user?.role || meta?.userRole || "SAP S/4HANA";
  const userInitials = useMemo(() => {
    const parts = String(userName).trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return String(userName).slice(0, 2).toUpperCase() || "SU";
  }, [userName]);

  const isMobile = viewport === "mobile";

  // External toolbar handlers
  const handleExportHtml = () => {
    const html = buildStandaloneHtml(design, palette);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug = String(appTitle)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "fiori-design";
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast(`Exported ${slug}.html`, "positive");
  };

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(design, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      triggerToast("Clipboard access unavailable", "critical");
    }
  };

  // Helper to render a semantic pill badge
  const renderToneBadge = (text, toneInput) => {
    const toneKey = normalizeTone(toneInput || inferToneFromText(text));
    const toneStyle = palette.tones[toneKey] || palette.tones.neutral;
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "2px 9px",
          borderRadius: "999px",
          fontSize: "11px",
          fontWeight: 600,
          lineHeight: "18px",
          backgroundColor: toneStyle.bg,
          color: toneStyle.text,
          border: `1px solid ${toneStyle.border}`,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            backgroundColor: toneStyle.text,
            flexShrink: 0,
          }}
        />
        {text}
      </span>
    );
  };

  // Section Renderers
  const renderTableSection = (sec, secIdx) => {
    const rawCols = Array.isArray(sec.columns) ? sec.columns : [];
    const cols = rawCols.map((c, idx) =>
      typeof c === "string"
        ? { key: c, label: c, align: "left" }
        : { key: c.key || c.label || `col-${idx}`, label: c.label || c.key || `Col ${idx + 1}`, align: c.align || "left" }
    );
    const rawRows = Array.isArray(sec.rows) ? sec.rows : [];
    const query = (tableSearch[secIdx] || "").toLowerCase().trim();
    const sortCfg = tableSort[secIdx] || { colIdx: null, dir: "asc" };

    const activeFilterEntries = Object.entries(filterValues).filter(
      ([, v]) => v && String(v).toLowerCase() !== "all"
    );

    const getCellDisplay = (row, col, colIdx) => {
      const raw = Array.isArray(row) ? row[colIdx] : row?.[col.key] ?? row?.[col.label];
      if (raw && typeof raw === "object") {
        return { text: raw.text ?? raw.label ?? raw.value ?? "", tone: raw.tone };
      }
      return { text: raw ?? "", tone: null };
    };

    let filteredRows = rawRows.filter((row) => {
      if (query) {
        const rowText = cols
          .map((col, idx) => String(getCellDisplay(row, col, idx).text).toLowerCase())
          .join(" ");
        if (!rowText.includes(query)) return false;
      }
      // Also softly filter by active dropdowns if any cell matches the selected filter value
      if (activeFilterEntries.length > 0 && !Array.isArray(row) && typeof row === "object" && row !== null) {
        for (const [fKey, fVal] of activeFilterEntries) {
          const matchingColKey = Object.keys(row).find(
            (k) => k.toLowerCase() === fKey.toLowerCase()
          );
          if (matchingColKey) {
            const cellVal = String(
              typeof row[matchingColKey] === "object" && row[matchingColKey] !== null
                ? row[matchingColKey].text ?? row[matchingColKey].value ?? ""
                : row[matchingColKey] ?? ""
            ).toLowerCase();
            if (cellVal && cellVal !== String(fVal).toLowerCase()) {
              return false;
            }
          }
        }
      }
      return true;
    });

    if (sortCfg.colIdx !== null && cols[sortCfg.colIdx]) {
      const sCol = cols[sortCfg.colIdx];
      filteredRows = [...filteredRows].sort((a, b) => {
        const va = String(getCellDisplay(a, sCol, sortCfg.colIdx).text);
        const vb = String(getCellDisplay(b, sCol, sortCfg.colIdx).text);
        const cmp = va.localeCompare(vb, undefined, { numeric: true, sensitivity: "base" });
        return sortCfg.dir === "asc" ? cmp : -cmp;
      });
    }

    return (
      <div key={secIdx} style={sectionCardStyle}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            marginBottom: "14px",
          }}
        >
          <div>
            {sec.title && (
              <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: palette.textPrimary }}>
                {sec.title}
              </h3>
            )}
            {sec.description && (
              <p style={{ margin: "3px 0 0", fontSize: "12px", color: palette.textSecondary }}>
                {sec.description}
              </p>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                value={tableSearch[secIdx] || ""}
                onChange={(e) => setTableSearch((prev) => ({ ...prev, [secIdx]: e.target.value }))}
                placeholder="Search table..."
                style={{
                  padding: "6px 10px 6px 28px",
                  fontSize: "12px",
                  borderRadius: "8px",
                  border: `1px solid ${palette.inputBorder}`,
                  backgroundColor: palette.inputBg,
                  color: palette.textPrimary,
                  outline: "none",
                  width: isMobile ? "160px" : "210px",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: "9px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: "12px",
                  color: palette.textMuted,
                  pointerEvents: "none",
                }}
              >
                🔍
              </span>
            </div>
            <span style={{ fontSize: "11px", color: palette.textMuted, fontWeight: 600 }}>
              {filteredRows.length} / {rawRows.length} items
            </span>
          </div>
        </div>

        <div style={{ overflowX: "auto", borderRadius: "8px", border: `1px solid ${palette.borderLight}` }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
            <thead>
              <tr style={{ backgroundColor: palette.surfaceAltBg }}>
                {cols.map((col, cIdx) => {
                  const isSorted = sortCfg.colIdx === cIdx;
                  return (
                    <th
                      key={col.key}
                      onClick={() =>
                        setTableSort((prev) => ({
                          ...prev,
                          [secIdx]: {
                            colIdx: cIdx,
                            dir: isSorted && sortCfg.dir === "asc" ? "desc" : "asc",
                          },
                        }))
                      }
                      style={{
                        textAlign: col.align,
                        padding: "10px 12px",
                        fontSize: "12px",
                        fontWeight: 700,
                        color: palette.textSecondary,
                        borderBottom: `1px solid ${palette.border}`,
                        cursor: "pointer",
                        userSelect: "none",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {col.label}{" "}
                      <span style={{ opacity: isSorted ? 1 : 0.35, fontSize: "10px" }}>
                        {isSorted ? (sortCfg.dir === "asc" ? "▲" : "▼") : "↕"}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={Math.max(cols.length, 1)}
                    style={{
                      padding: "24px",
                      textAlign: "center",
                      color: palette.textMuted,
                      fontSize: "13px",
                    }}
                  >
                    No matching records found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    onClick={() => triggerToast(`Selected row #${rIdx + 1} in ${sec.title || "Table"}`, "informative")}
                    style={{
                      borderBottom:
                        rIdx < filteredRows.length - 1 ? `1px solid ${palette.borderLight}` : "none",
                      cursor: "pointer",
                      transition: "background-color 0.12s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = palette.rowHover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                    }}
                  >
                    {cols.map((col, cIdx) => {
                      const { text, tone } = getCellDisplay(row, col, cIdx);
                      const detectedTone = tone || inferToneFromText(text);
                      const isStatusCol =
                        detectedTone !== null ||
                        /status|state|priority|health|tone/i.test(col.label);
                      return (
                        <td
                          key={col.key}
                          style={{
                            padding: "10px 12px",
                            color: palette.textPrimary,
                            textAlign: col.align,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {isStatusCol && detectedTone
                            ? renderToneBadge(String(text), detectedTone)
                            : String(text)}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderFormSection = (sec, secIdx) => {
    const fields = Array.isArray(sec.fields) ? sec.fields : [];
    return (
      <div key={secIdx} style={sectionCardStyle}>
        {sec.title && (
          <h3 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: 700, color: palette.textPrimary }}>
            {sec.title}
          </h3>
        )}
        {sec.description && (
          <p style={{ margin: "0 0 14px", fontSize: "12px", color: palette.textSecondary }}>
            {sec.description}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerToast(`${sec.submitLabel || "Form"} submitted successfully`, "positive");
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
              gap: "14px",
            }}
          >
            {fields.map((field, fIdx) => {
              const fKey = `${secIdx}:${field.id || field.name || field.label || fIdx}`;
              const label = field.label || field.name || `Field ${fIdx + 1}`;
              const fType = String(field.type || "text").toLowerCase();
              const currentVal =
                formState[fKey] !== undefined
                  ? formState[fKey]
                  : field.value ?? field.defaultValue ?? (fType === "checkbox" || fType === "toggle" ? false : "");
              const isFullWidth = field.fullWidth || fType === "textarea";

              const inputStyle = {
                width: "100%",
                padding: "8px 10px",
                fontSize: "13px",
                borderRadius: "6px",
                border: `1px solid ${palette.inputBorder}`,
                backgroundColor: field.readOnly ? palette.surfaceAltBg : palette.inputBg,
                color: palette.textPrimary,
                outline: "none",
                boxSizing: "border-box",
              };

              return (
                <div
                  key={fKey}
                  style={{
                    gridColumn: isFullWidth && !isMobile ? "1 / -1" : "auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: "5px",
                  }}
                >
                  <label
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      color: palette.textSecondary,
                    }}
                  >
                    {label}
                    {field.required && <span style={{ color: palette.tones.negative.text }}> *</span>}
                  </label>

                  {fType === "select" ? (
                    <select
                      value={currentVal}
                      disabled={field.readOnly}
                      onChange={(e) => setFormState((prev) => ({ ...prev, [fKey]: e.target.value }))}
                      style={inputStyle}
                    >
                      {(Array.isArray(field.options) ? field.options : ["Option 1", "Option 2"]).map(
                        (opt, oIdx) => {
                          const oVal = typeof opt === "string" ? opt : opt.value ?? opt.label;
                          const oLbl = typeof opt === "string" ? opt : opt.label ?? opt.value;
                          return (
                            <option key={oIdx} value={oVal}>
                              {oLbl}
                            </option>
                          );
                        }
                      )}
                    </select>
                  ) : fType === "textarea" ? (
                    <textarea
                      rows={3}
                      value={currentVal}
                      readOnly={field.readOnly}
                      placeholder={field.placeholder || ""}
                      onChange={(e) => setFormState((prev) => ({ ...prev, [fKey]: e.target.value }))}
                      style={{ ...inputStyle, resize: "vertical" }}
                    />
                  ) : fType === "checkbox" || fType === "toggle" ? (
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "13px",
                        color: palette.textPrimary,
                        cursor: "pointer",
                        paddingTop: "4px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(currentVal)}
                        disabled={field.readOnly}
                        onChange={(e) => setFormState((prev) => ({ ...prev, [fKey]: e.target.checked }))}
                        style={{ accentColor: palette.primary, width: "16px", height: "16px" }}
                      />
                      <span>{field.placeholder || "Enabled"}</span>
                    </label>
                  ) : (
                    <input
                      type={["number", "date", "email", "password"].includes(fType) ? fType : "text"}
                      value={currentVal}
                      readOnly={field.readOnly}
                      placeholder={field.placeholder || ""}
                      onChange={(e) => setFormState((prev) => ({ ...prev, [fKey]: e.target.value }))}
                      style={inputStyle}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end", gap: "8px" }}>
            <button
              type="button"
              onClick={() => {
                setFormState({});
                triggerToast("Form reset to defaults", "informative");
              }}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                border: `1px solid ${palette.border}`,
                backgroundColor: "transparent",
                color: palette.textPrimary,
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reset
            </button>
            <button
              type="submit"
              style={{
                padding: "7px 16px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: palette.primary,
                color: palette.primaryText,
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {sec.submitLabel || "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    );
  };

  const renderCardsSection = (sec, secIdx) => {
    const cards = Array.isArray(sec.cards) ? sec.cards : [];
    return (
      <div key={secIdx} style={sectionCardStyle}>
        {sec.title && (
          <h3 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: 700, color: palette.textPrimary }}>
            {sec.title}
          </h3>
        )}
        {sec.description && (
          <p style={{ margin: "0 0 14px", fontSize: "12px", color: palette.textSecondary }}>
            {sec.description}
          </p>
        )}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "12px",
          }}
        >
          {cards.map((card, cIdx) => {
            const statusText = card.status || card.badge;
            return (
              <div
                key={cIdx}
                style={{
                  backgroundColor: palette.surfaceAltBg,
                  border: `1px solid ${palette.borderLight}`,
                  borderRadius: "10px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "8px",
                    }}
                  >
                    <div style={{ fontSize: "14px", fontWeight: 700, color: palette.textPrimary }}>
                      {card.title || `Card ${cIdx + 1}`}
                    </div>
                    {statusText && renderToneBadge(statusText, card.tone)}
                  </div>
                  {card.subtitle && (
                    <div style={{ fontSize: "12px", color: palette.textMuted, marginTop: "2px" }}>
                      {card.subtitle}
                    </div>
                  )}
                  {(card.description || card.body) && (
                    <p
                      style={{
                        margin: "8px 0 0",
                        fontSize: "12.5px",
                        color: palette.textSecondary,
                        lineHeight: 1.45,
                      }}
                    >
                      {card.description || card.body}
                    </p>
                  )}
                </div>

                {(card.value || card.action) && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingTop: "8px",
                      borderTop: `1px solid ${palette.borderLight}`,
                    }}
                  >
                    <span style={{ fontSize: "15px", fontWeight: 700, color: palette.primary }}>
                      {card.value || ""}
                    </span>
                    {card.action && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerToast(`${card.action}: ${card.title || "Item"}`, "informative")
                        }
                        style={{
                          padding: "5px 10px",
                          borderRadius: "6px",
                          border: `1px solid ${palette.border}`,
                          backgroundColor: palette.surfaceBg,
                          color: palette.primary,
                          fontSize: "11.5px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {card.action}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSplitSection = (sec, secIdx) => {
    const items = Array.isArray(sec.items)
      ? sec.items
      : Array.isArray(sec.masterItems)
      ? sec.masterItems
      : [];
    const activeIdx = Math.min(splitSelected[secIdx] ?? 0, Math.max(items.length - 1, 0));
    const currentItem = items[activeIdx] || null;

    return (
      <div key={secIdx} style={sectionCardStyle}>
        {sec.title && (
          <h3 style={{ margin: "0 0 12px", fontSize: "15px", fontWeight: 700, color: palette.textPrimary }}>
            {sec.title}
          </h3>
        )}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "280px 1fr",
            border: `1px solid ${palette.borderLight}`,
            borderRadius: "10px",
            overflow: "hidden",
            minHeight: "260px",
          }}
        >
          {/* Master List */}
          <div
            style={{
              backgroundColor: palette.surfaceAltBg,
              borderRight: isMobile ? "none" : `1px solid ${palette.borderLight}`,
              borderBottom: isMobile ? `1px solid ${palette.borderLight}` : "none",
              maxHeight: isMobile ? "200px" : "360px",
              overflowY: "auto",
            }}
          >
            {items.length === 0 ? (
              <div style={{ padding: "16px", fontSize: "12px", color: palette.textMuted }}>
                No items available.
              </div>
            ) : (
              items.map((item, idx) => {
                const selected = idx === activeIdx;
                return (
                  <div
                    key={idx}
                    onClick={() => setSplitSelected((prev) => ({ ...prev, [secIdx]: idx }))}
                    style={{
                      padding: "11px 14px",
                      cursor: "pointer",
                      backgroundColor: selected ? palette.rowSelected : "transparent",
                      borderLeft: selected ? `3px solid ${palette.primary}` : "3px solid transparent",
                      borderBottom: `1px solid ${palette.borderLight}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span style={{ fontSize: "13px", fontWeight: 700, color: palette.textPrimary }}>
                        {item.title || item.label || `Item ${idx + 1}`}
                      </span>
                      {item.status && renderToneBadge(item.status, item.tone)}
                    </div>
                    {item.subtitle && (
                      <div style={{ fontSize: "11.5px", color: palette.textSecondary, marginTop: "3px" }}>
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Detail Pane */}
          <div style={{ padding: "16px 18px", backgroundColor: palette.surfaceBg }}>
            {!currentItem ? (
              <div style={{ color: palette.textMuted, fontSize: "13px" }}>
                Select an item from the list to inspect details.
              </div>
            ) : (
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "12px",
                    paddingBottom: "12px",
                    borderBottom: `1px solid ${palette.borderLight}`,
                  }}
                >
                  <div>
                    <h4 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: palette.textPrimary }}>
                      {currentItem.title || currentItem.label}
                    </h4>
                    {currentItem.subtitle && (
                      <div style={{ fontSize: "12px", color: palette.textSecondary, marginTop: "2px" }}>
                        {currentItem.subtitle}
                      </div>
                    )}
                  </div>
                  {currentItem.status && renderToneBadge(currentItem.status, currentItem.tone)}
                </div>

                {currentItem.description && (
                  <p style={{ fontSize: "13px", color: palette.textSecondary, margin: "12px 0" }}>
                    {currentItem.description}
                  </p>
                )}

                {Array.isArray(currentItem.details) && currentItem.details.length > 0 && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
                      gap: "10px",
                      marginTop: "12px",
                    }}
                  >
                    {currentItem.details.map((d, dIdx) => (
                      <div
                        key={dIdx}
                        style={{
                          padding: "8px 10px",
                          borderRadius: "6px",
                          backgroundColor: palette.surfaceAltBg,
                          border: `1px solid ${palette.borderLight}`,
                        }}
                      >
                        <div style={{ fontSize: "11px", color: palette.textMuted, fontWeight: 600 }}>
                          {d.label || d.key}
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: palette.textPrimary, marginTop: "2px" }}>
                          {d.value}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {Array.isArray(currentItem.actions) && currentItem.actions.length > 0 && (
                  <div style={{ marginTop: "14px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {currentItem.actions.map((act, aIdx) => {
                      const actLabel = typeof act === "string" ? act : act.label;
                      return (
                        <button
                          key={aIdx}
                          type="button"
                          onClick={() =>
                            triggerToast(
                              `${actLabel} on "${currentItem.title || currentItem.label}"`,
                              aIdx === 0 ? "positive" : "informative"
                            )
                          }
                          style={{
                            padding: "6px 12px",
                            borderRadius: "7px",
                            border: aIdx === 0 ? "none" : `1px solid ${palette.border}`,
                            backgroundColor: aIdx === 0 ? palette.primary : "transparent",
                            color: aIdx === 0 ? palette.primaryText : palette.textPrimary,
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {actLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const sectionCardStyle = {
    backgroundColor: palette.surfaceBg,
    border: `1px solid ${palette.border}`,
    borderRadius: palette.cardRadius,
    padding: isMobile ? "14px" : "18px",
    boxShadow: palette.shadow,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
      {/* External Preview Toolbar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          padding: "8px 12px",
          borderRadius: "10px",
          backgroundColor: palette.isDark ? "#1a2027" : "#f1f4f8",
          border: `1px solid ${palette.border}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              color: palette.textSecondary,
              marginRight: "4px",
            }}
          >
            Viewport
          </span>
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            style={{
              padding: "5px 11px",
              borderRadius: "7px",
              border: `1px solid ${viewport === "desktop" ? palette.primary : palette.border}`,
              backgroundColor: viewport === "desktop" ? palette.primary : palette.surfaceBg,
              color: viewport === "desktop" ? palette.primaryText : palette.textPrimary,
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Desktop 100%
          </button>
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            style={{
              padding: "5px 11px",
              borderRadius: "7px",
              border: `1px solid ${viewport === "mobile" ? palette.primary : palette.border}`,
              backgroundColor: viewport === "mobile" ? palette.primary : palette.surfaceBg,
              color: viewport === "mobile" ? palette.primaryText : palette.textPrimary,
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Mobile 390px
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 600,
              padding: "3px 8px",
              borderRadius: "6px",
              backgroundColor: palette.primarySoftBg,
              color: palette.primarySoftText,
            }}
          >
            {palette.label}
          </span>
          <button
            type="button"
            onClick={handleExportHtml}
            style={{
              padding: "5px 12px",
              borderRadius: "7px",
              border: `1px solid ${palette.border}`,
              backgroundColor: palette.surfaceBg,
              color: palette.textPrimary,
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Export HTML
          </button>
          <button
            type="button"
            onClick={handleCopySpec}
            style={{
              padding: "5px 12px",
              borderRadius: "7px",
              border: `1px solid ${copiedJson ? palette.tones.positive.border : palette.border}`,
              backgroundColor: copiedJson ? palette.tones.positive.bg : palette.surfaceBg,
              color: copiedJson ? palette.tones.positive.text : palette.textPrimary,
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {copiedJson ? "Copied JSON ✓" : "Copy Spec JSON"}
          </button>
        </div>
      </div>

      {/* Rendered Website / Fiori Horizon App Frame */}
      <div
        style={{
          width: isMobile ? "390px" : "100%",
          maxWidth: "100%",
          margin: isMobile ? "0 auto" : "0",
          backgroundColor: palette.canvasBg,
          color: palette.textPrimary,
          borderRadius: isMobile ? "24px" : "12px",
          border: isMobile ? `6px solid ${palette.isDark ? "#2d3748" : "#1e293b"}` : `1px solid ${palette.border}`,
          boxShadow: palette.shadow,
          overflow: "hidden",
          position: "relative",
          fontFamily: '"72", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          transition: "width 0.22s ease",
        }}
      >
        {/* Fiori Shell Bar */}
        <header
          style={{
            backgroundColor: palette.shellBg,
            color: palette.shellText,
            borderBottom: `1px solid ${palette.shellBorder}`,
            padding: isMobile ? "10px 14px" : "10px 20px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
            <div
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "8px",
                backgroundColor: palette.shellLogoBg,
                color: palette.shellLogoText,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "12px",
                flexShrink: 0,
              }}
            >
              SAP
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {appTitle}
              </div>
              {subtitle && (
                <div style={{ fontSize: "11px", opacity: 0.78 }}>{subtitle}</div>
              )}
            </div>
          </div>

          {/* Nav Tabs */}
          {navTabs.length > 0 && (
            <nav
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                flexWrap: "wrap",
              }}
            >
              {navTabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      triggerToast(`Switched view to ${tab.label}`, "informative");
                    }}
                    style={{
                      padding: "6px 11px",
                      borderRadius: "7px",
                      border: "none",
                      backgroundColor: isActive
                        ? palette.shellBg === "#ffffff" || palette.isDark
                          ? palette.primarySoftBg
                          : "rgba(255,255,255,0.18)"
                        : "transparent",
                      color: isActive
                        ? palette.shellBg === "#ffffff" || palette.isDark
                          ? palette.primarySoftText
                          : "#ffffff"
                        : palette.shellText,
                      fontSize: "12.5px",
                      fontWeight: isActive ? 700 : 500,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && (
                      <span
                        style={{
                          fontSize: "10px",
                          padding: "1px 6px",
                          borderRadius: "999px",
                          backgroundColor: palette.primary,
                          color: palette.primaryText,
                          fontWeight: 700,
                        }}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* User Avatar Pill */}
          <div
            title={`${userName} · ${userRole}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "4px 10px 4px 5px",
              borderRadius: "999px",
              backgroundColor:
                palette.shellBg === "#ffffff" || palette.isDark
                  ? palette.surfaceAltBg
                  : "rgba(255, 255, 255, 0.14)",
              border: `1px solid ${palette.shellBorder}`,
            }}
          >
            <span
              style={{
                width: "24px",
                height: "24px",
                borderRadius: "50%",
                backgroundColor: palette.primary,
                color: palette.primaryText,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "10.5px",
                fontWeight: 700,
              }}
            >
              {userInitials}
            </span>
            {!isMobile && (
              <span style={{ fontSize: "12px", fontWeight: 600 }}>{userName}</span>
            )}
          </div>
        </header>

        {/* Main Fiori Workspace Content */}
        <div
          style={{
            padding: isMobile ? "14px" : "20px",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {/* KPI Strip */}
          {kpis.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile
                  ? "repeat(2, minmax(0, 1fr))"
                  : "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "12px",
              }}
            >
              {kpis.map((kpi, idx) => {
                const toneKey = normalizeTone(kpi.tone || kpi.status || "informative");
                const badgeText = kpi.delta || kpi.trend || kpi.statusLabel || toneKey;
                return (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: palette.surfaceBg,
                      border: `1px solid ${palette.border}`,
                      borderRadius: palette.cardRadius,
                      padding: "14px 16px",
                      boxShadow: palette.shadow,
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: palette.textSecondary,
                        }}
                      >
                        {kpi.label || kpi.title || `KPI ${idx + 1}`}
                      </span>
                      {renderToneBadge(badgeText, toneKey)}
                    </div>
                    <div
                      style={{
                        fontSize: isMobile ? "20px" : "24px",
                        fontWeight: 700,
                        color: palette.textPrimary,
                        letterSpacing: "-0.02em",
                      }}
                    >
                      {kpi.value ?? "—"}
                      {kpi.unit && (
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: 500,
                            color: palette.textMuted,
                            marginLeft: "4px",
                          }}
                        >
                          {kpi.unit}
                        </span>
                      )}
                    </div>
                    {kpi.subtitle && (
                      <div style={{ fontSize: "11px", color: palette.textMuted }}>{kpi.subtitle}</div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Filter & Action Bar */}
          {(filterFields.length > 0 || primaryActions.length > 0) && (
            <div
              style={{
                backgroundColor: palette.surfaceBg,
                border: `1px solid ${palette.border}`,
                borderRadius: palette.cardRadius,
                padding: "12px 16px",
                boxShadow: palette.shadow,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: "12px",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "flex-end" }}>
                {filterFields.map((field) => (
                  <div key={field.id} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <label
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: palette.textSecondary,
                      }}
                    >
                      {field.label}
                    </label>
                    <select
                      value={filterValues[field.id] ?? field.defaultValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFilterValues((prev) => ({ ...prev, [field.id]: val }));
                        triggerToast(`Filter "${field.label}" set to ${val}`, "informative");
                      }}
                      style={{
                        padding: "6px 10px",
                        fontSize: "12.5px",
                        borderRadius: "7px",
                        border: `1px solid ${palette.inputBorder}`,
                        backgroundColor: palette.inputBg,
                        color: palette.textPrimary,
                        outline: "none",
                        minWidth: "130px",
                      }}
                    >
                      {field.options.map((opt, oIdx) => (
                        <option key={oIdx} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {primaryActions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() =>
                      triggerToast(
                        `Executed "${action.label}"`,
                        action.tone ? normalizeTone(action.tone) : action.primary ? "positive" : "informative"
                      )
                    }
                    style={{
                      padding: "7px 14px",
                      borderRadius: "8px",
                      border: action.primary ? "none" : `1px solid ${palette.border}`,
                      backgroundColor: action.primary ? palette.primary : palette.surfaceAltBg,
                      color: action.primary ? palette.primaryText : palette.textPrimary,
                      fontSize: "12.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic Sections */}
          {sections.length === 0 ? (
            <div
              style={{
                ...sectionCardStyle,
                textAlign: "center",
                padding: "32px 16px",
                color: palette.textMuted,
                fontSize: "13px",
              }}
            >
              No sections defined in <code>webDesign.sections</code>.
            </div>
          ) : (
            sections.map((sec, idx) => {
              const secType = String(sec.type || sec.kind || "cards").toLowerCase();
              if (secType === "table") return renderTableSection(sec, idx);
              if (secType === "form") return renderFormSection(sec, idx);
              if (secType === "split") return renderSplitSection(sec, idx);
              return renderCardsSection(sec, idx);
            })
          )}
        </div>

        {/* In-Frame Toast Feedback */}
        {toast && (
          <div
            role="status"
            style={{
              position: "absolute",
              bottom: "16px",
              right: "16px",
              left: isMobile ? "16px" : "auto",
              zIndex: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              padding: "10px 14px",
              borderRadius: "10px",
              backgroundColor: palette.isDark ? "#0f1419" : "#1d2d3e",
              color: "#ffffff",
              fontSize: "12.5px",
              fontWeight: 600,
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
              border: `1px solid ${palette.tones[toast.tone]?.border || "rgba(255,255,255,0.15)"}`,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: palette.tones[toast.tone]?.text || "#4db1ff",
                  flexShrink: 0,
                }}
              />
              {toast.message}
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              style={{
                background: "transparent",
                border: "none",
                color: "#cbd5e1",
                cursor: "pointer",
                fontSize: "14px",
                lineHeight: 1,
                padding: "0 2px",
              }}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
