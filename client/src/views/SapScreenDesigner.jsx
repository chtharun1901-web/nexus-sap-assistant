import React, { useState, useEffect } from "react";
import RfTerminalRenderer from "../components/RfTerminalRenderer";
import WebDesignRenderer from "../components/WebDesignRenderer";

const SAP_THEMES = [
  { id: "itsmobile_classic", label: "Original SAP RF" },
  { id: "horizon_morning", label: "Horizon" },
  { id: "horizon_evening", label: "Horizon Dark" },
  { id: "quartz_light", label: "Quartz Light" },
  { id: "belize", label: "Belize" },
];

const GENERATION_MODES = [
  { id: "auto", label: "Auto" },
  { id: "rf", label: "SAP RF Screen" },
  { id: "web", label: "Website / Fiori" },
  { id: "both", label: "Both (RF + Web)" },
];

const RF_PROFILES = [
  { id: "16x20", label: "16x20 Handheld" },
  { id: "8x40", label: "8x40 Compact" },
  { id: "mobgui", label: "MobGUI / Personas" },
];

const STARTER_PROMPTS = [
  {
    label: "EWM Putaway by HU (RF)",
    prompt:
      "EWM Putaway by HU RF scan flow with source bin verification, destination storage bin scan, and split/exception handling for full bins.",
  },
  {
    label: "Sales Order Picking RF Flow",
    prompt:
      "SAP EWM Sales Order Picking RF workflow with pick-HU assignment, material barcode verification, quantity confirmation, and short-pick exception code.",
  },
  {
    label: "Inbound Receiving Portal (Web)",
    prompt:
      "Inbound Receiving Warehouse KPI & ASN Dashboard web app with dock door schedule, overdue deliveries, GR posting status, and exception queue.",
  },
  {
    label: "Yard Check-In RF + Web Suite",
    prompt:
      "SAP Yard Logistics trailer check-in suite with an RF handheld gate scan flow for security guards and a Fiori web yard overview board for dispatchers.",
  },
];

export default function SapScreenDesigner({ onNavigate }) {
  const [sapTheme, setSapTheme] = useState("itsmobile_classic");
  const [mode, setMode] = useState("auto");
  const [rfProfile, setRfProfile] = useState("16x20");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [design, setDesign] = useState(null);
  const [splitTab, setSplitTab] = useState("rf");
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 1100 : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1099px)");
    const onChange = (e) => setIsNarrow(e.matches);
    setIsNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const showRfProfile = mode === "auto" || mode === "rf" || mode === "both";

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("nexus_token") || "";
      const headers = { "Content-Type": "application/json" };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch("/api/screen-designer/generate", {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: trimmed,
          mode,
          rfProfile,
          sapTheme,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error || data?.message || `Generation failed (HTTP ${res.status})`
        );
      }

      setDesign(data);
      if (data?.resolvedMode === "both") {
        setSplitTab("rf");
      }
    } catch (err) {
      setError(err?.message || "Failed to generate design. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleGenerate();
    }
  };

  const meta = design?.meta || {};
  const ddicTables = meta.ddicTables || design?.ddicTables || [];
  const engine = design?.engine || meta.engine;
  const resolvedMode = design?.resolvedMode;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        overflow: "hidden",
        background: "var(--bg-main, #F5F1EB)",
        color: "var(--text-primary, #1F1E1C)",
        fontFamily: "var(--font-sans, system-ui, -apple-system, sans-serif)",
      }}
    >
      {/* Clean Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          padding: "10px 20px",
          background: "var(--bg-card, #FFFFFF)",
          borderBottom: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate("workspace")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "var(--bg-surface, #F4F1EA)",
              border: "1px solid var(--border-subtle, rgba(0,0,0,0.1))",
              borderRadius: 6,
              padding: "6px 11px",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--text-primary)",
              cursor: "pointer",
            }}
          >
            <span>&larr;</span>
            <span>Back to Workspace</span>
          </button>

          <h1
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "-0.01em",
              color: "var(--text-primary)",
            }}
          >
            SAP RF &amp; Web UI Studio
          </h1>
        </div>

        {/* SAP Theme Selector Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 6,
          }}
        >
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              color: "var(--text-muted, #6B6760)",
              marginRight: 2,
            }}
          >
            Theme:
          </span>
          {SAP_THEMES.map((theme) => {
            const active = sapTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSapTheme(theme.id)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 999,
                  border: active
                    ? "1.5px solid #0070F2"
                    : "1px solid var(--border-subtle, rgba(0,0,0,0.12))",
                  background: active
                    ? "rgba(0, 112, 242, 0.1)"
                    : "var(--bg-surface, #F7F5F0)",
                  color: active ? "#0070F2" : "var(--text-primary)",
                  fontSize: 11.5,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {theme.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Prompt-First Composer Bar */}
      <section
        style={{
          padding: "14px 20px",
          background: "var(--bg-card, #FFFFFF)",
          borderBottom: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            maxWidth: 1320,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {/* Controls Row: Mode Segmented Control + RF Profile */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            <div
              role="group"
              aria-label="Design Mode"
              style={{
                display: "inline-flex",
                padding: 3,
                borderRadius: 8,
                background: "var(--bg-surface, #F3F0EA)",
                border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                gap: 2,
              }}
            >
              {GENERATION_MODES.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    style={{
                      padding: "5px 12px",
                      borderRadius: 6,
                      border: "none",
                      background: active ? "var(--bg-card, #FFFFFF)" : "transparent",
                      color: active ? "var(--text-primary)" : "var(--text-muted, #6B6760)",
                      boxShadow: active ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                      fontSize: 12,
                      fontWeight: active ? 700 : 500,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {showRfProfile && (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: "var(--text-muted, #6B6760)",
                  }}
                >
                  RF Profile:
                </span>
                <div style={{ display: "inline-flex", gap: 4 }}>
                  {RF_PROFILES.map((prof) => {
                    const active = rfProfile === prof.id;
                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => setRfProfile(prof.id)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: active
                            ? "1.5px solid #D4622B"
                            : "1px solid var(--border-subtle, rgba(0,0,0,0.1))",
                          background: active
                            ? "rgba(212, 98, 43, 0.08)"
                            : "var(--bg-surface, #F7F5F0)",
                          color: active ? "#D4622B" : "var(--text-primary)",
                          fontSize: 11.5,
                          fontWeight: active ? 700 : 500,
                          cursor: "pointer",
                        }}
                      >
                        {prof.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Prompt Textarea + Generate Button */}
          <div
            style={{
              display: "flex",
              alignItems: "stretch",
              gap: 10,
              flexWrap: isNarrow ? "wrap" : "nowrap",
            }}
          >
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder="Describe your SAP RF workflow or Website / Fiori screen (e.g. 'EWM Putaway by HU RF scan flow with split exception' or 'Inbound Receiving Warehouse KPI & ASN Dashboard web app')..."
              style={{
                flex: 1,
                minWidth: 260,
                padding: "10px 14px",
                borderRadius: 8,
                border: "1px solid var(--border-subtle, rgba(0,0,0,0.14))",
                background: "var(--bg-surface, #FAF8F5)",
                color: "var(--text-primary)",
                fontSize: 13,
                lineHeight: 1.45,
                resize: "vertical",
                fontFamily: "inherit",
                outline: "none",
              }}
            />

            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              style={{
                padding: "0 20px",
                minHeight: 44,
                borderRadius: 8,
                border: "none",
                background:
                  loading || !prompt.trim()
                    ? "rgba(212, 98, 43, 0.45)"
                    : "linear-gradient(135deg, #D4622B 0%, #B84D19 100%)",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 700,
                cursor: loading || !prompt.trim() ? "not-allowed" : "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                whiteSpace: "nowrap",
                boxShadow:
                  loading || !prompt.trim()
                    ? "none"
                    : "0 2px 8px rgba(212, 98, 43, 0.25)",
                transition: "all 0.15s ease",
              }}
            >
              {loading ? (
                <>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      border: "2px solid rgba(255,255,255,0.35)",
                      borderTopColor: "#FFFFFF",
                      display: "inline-block",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <span>✨</span>
                  <span>Generate Design</span>
                </>
              )}
            </button>
          </div>

          {/* Starter Prompt Chips (only fill textarea on click) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 6,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "var(--text-muted, #6B6760)",
                marginRight: 2,
              }}
            >
              Starters:
            </span>
            {STARTER_PROMPTS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => setPrompt(chip.prompt)}
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  border: "1px solid var(--border-subtle, rgba(0,0,0,0.1))",
                  background: "var(--bg-surface, #F7F5F0)",
                  color: "var(--text-primary)",
                  fontSize: 11.5,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "9px 12px",
                borderRadius: 6,
                background: "rgba(220, 38, 38, 0.08)",
                border: "1px solid rgba(220, 38, 38, 0.28)",
                color: "#B91C1C",
                fontSize: 12.5,
                fontWeight: 500,
              }}
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                style={{
                  background: "none",
                  border: "none",
                  color: "#B91C1C",
                  cursor: "pointer",
                  fontSize: 14,
                  fontWeight: 700,
                  padding: "0 4px",
                }}
              >
                &times;
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Canvas Area */}
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {!design ? (
          /* Clean Empty State */
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                maxWidth: 520,
                textAlign: "center",
                padding: "36px 28px",
                borderRadius: 12,
                background: "var(--bg-card, #FFFFFF)",
                border: "1px dashed var(--border-subtle, rgba(0,0,0,0.16))",
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 10 }}>
                {loading ? "⏳" : "✨"}
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: "var(--text-primary)",
                  marginBottom: 8,
                }}
              >
                {loading ? "Synthesizing SAP Design..." : "Ready to Design"}
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  lineHeight: 1.55,
                  color: "var(--text-muted, #6B6760)",
                }}
              >
                Enter a prompt above and click Generate Design to synthesize real
                SAP-themed RF handheld flows or Web/Fiori UIs.
              </p>
            </div>
          </div>
        ) : (
          /* Generated Output Canvas */
          <div
            style={{
              maxWidth: 1440,
              width: "100%",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              flex: 1,
            }}
          >
            {/* Compact Metadata Strip */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
                padding: "10px 14px",
                borderRadius: 8,
                background: "var(--bg-card, #FFFFFF)",
                border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                {meta.title && (
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                    }}
                  >
                    {meta.title}
                  </span>
                )}
                {meta.module && (
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      padding: "2px 8px",
                      borderRadius: 4,
                      background: "rgba(0, 112, 242, 0.1)",
                      color: "#0070F2",
                    }}
                  >
                    {meta.module}
                  </span>
                )}
                {meta.tcodeOrApp && (
                  <span
                    style={{
                      fontSize: 11,
                      fontFamily: "var(--font-mono, monospace)",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 4,
                      background: "rgba(212, 98, 43, 0.1)",
                      color: "#D4622B",
                    }}
                  >
                    {meta.tcodeOrApp}
                  </span>
                )}
                {ddicTables.length > 0 && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 4,
                    }}
                  >
                    {ddicTables.map((item, idx) => {
                      const label =
                        typeof item === "string"
                          ? item
                          : item?.table || item?.name || "";
                      if (!label) return null;
                      return (
                        <span
                          key={`${label}-${idx}`}
                          title={typeof item === "object" ? item.desc : undefined}
                          style={{
                            fontSize: 10.5,
                            fontFamily: "var(--font-mono, monospace)",
                            padding: "2px 6px",
                            borderRadius: 4,
                            background: "var(--bg-surface, #F3F0EA)",
                            border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                            color: "var(--text-muted, #6B6760)",
                          }}
                        >
                          {label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {engine && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "var(--bg-surface, #F3F0EA)",
                    border: "1px solid var(--border-subtle, rgba(0,0,0,0.1))",
                    color: "var(--text-muted, #6B6760)",
                  }}
                >
                  Engine: {engine}
                </span>
              )}
            </div>

            {/* Rendered Output */}
            {resolvedMode === "rf" && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  padding: "8px 0",
                }}
              >
                <RfTerminalRenderer
                  rfDesign={design.rfDesign}
                  sapTheme={sapTheme}
                  rfProfile={rfProfile}
                  meta={design.meta}
                />
              </div>
            )}

            {resolvedMode === "web" && (
              <div style={{ width: "100%" }}>
                <WebDesignRenderer
                  webDesign={design.webDesign}
                  sapTheme={sapTheme}
                  meta={design.meta}
                />
              </div>
            )}

            {resolvedMode === "both" && (
              <>
                {isNarrow ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div
                      style={{
                        display: "inline-flex",
                        alignSelf: "flex-start",
                        padding: 3,
                        borderRadius: 8,
                        background: "var(--bg-card, #FFFFFF)",
                        border: "1px solid var(--border-subtle, rgba(0,0,0,0.1))",
                        gap: 4,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSplitTab("rf")}
                        style={{
                          padding: "6px 14px",
                          borderRadius: 6,
                          border: "none",
                          background:
                            splitTab === "rf" ? "#0070F2" : "transparent",
                          color:
                            splitTab === "rf"
                              ? "#FFFFFF"
                              : "var(--text-primary)",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        RF Handheld
                      </button>
                      <button
                        type="button"
                        onClick={() => setSplitTab("web")}
                        style={{
                          padding: "6px 14px",
                          borderRadius: 6,
                          border: "none",
                          background:
                            splitTab === "web" ? "#0070F2" : "transparent",
                          color:
                            splitTab === "web"
                              ? "#FFFFFF"
                              : "var(--text-primary)",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Web / Fiori UI
                      </button>
                    </div>

                    {splitTab === "rf" ? (
                      <div style={{ display: "flex", justifyContent: "center" }}>
                        <RfTerminalRenderer
                          rfDesign={design.rfDesign}
                          sapTheme={sapTheme}
                          rfProfile={rfProfile}
                          meta={design.meta}
                        />
                      </div>
                    ) : (
                      <WebDesignRenderer
                        webDesign={design.webDesign}
                        sapTheme={sapTheme}
                        meta={design.meta}
                      />
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "minmax(360px, 440px) minmax(0, 1fr)",
                      gap: 20,
                      alignItems: "start",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: "var(--text-muted, #6B6760)",
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                        }}
                      >
                        RF Handheld
                      </div>
                      <RfTerminalRenderer
                        rfDesign={design.rfDesign}
                        sapTheme={sapTheme}
                        rfProfile={rfProfile}
                        meta={design.meta}
                      />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        minWidth: 0,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: "var(--text-muted, #6B6760)",
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                        }}
                      >
                        Web / Fiori UI
                      </div>
                      <WebDesignRenderer
                        webDesign={design.webDesign}
                        sapTheme={sapTheme}
                        meta={design.meta}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
