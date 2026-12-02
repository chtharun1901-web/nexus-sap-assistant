import { useState, useEffect } from "react";
import { api } from "../api.js";
import { useAuth } from "../App.jsx";

const SUGGESTED_TOPICS = [
  { label: "SMQ2 Queue Jam", query: "SMQ2" },
  { label: "Production Material Request (PMR)", query: "PMR" },
  { label: "bgRFC vs qRFC", query: "bgRFC" },
  { label: "Production Supply Area (PSA)", query: "PSA" },
  { label: "OSS Note 2871625", query: "2871625" },
  { label: "Staging Bins", query: "staging" },
];

const QUICK_STUDIOS = [
  {
    id: "workspace",
    icon: "💬",
    title: "AI Copilot Workspace",
    desc: "Grounded SAP Q&A, OSS citations & triage",
  },
  {
    id: "screen-designer",
    icon: "🖥️",
    title: "SAP RF & Web Studio",
    desc: "Prompt-first /SCWM/RFUI & Fiori UI flows",
  },
  {
    id: "scenario-studio",
    icon: "🧪",
    title: "Scenario Battle Studio",
    desc: "2-model test matrix & color-coded Excel",
  },
  {
    id: "cases",
    icon: "📂",
    title: "Incidents & Runbooks",
    desc: "Active SAP cases & verified playbooks",
  },
];

const CATEGORY_STYLES = {
  "Official SAP Help": { bg: "var(--blue-light)", border: "var(--blue-border)", text: "var(--blue-text)" },
  "Official SAP OSS Note": { bg: "var(--green-light)", border: "var(--green-border)", text: "var(--green-text)" },
  Investigation: { bg: "var(--amber-light)", border: "var(--amber-border)", text: "var(--amber-text)" },
  Template: { bg: "rgba(212,98,43,0.1)", border: "rgba(212,98,43,0.28)", text: "#B84D19" },
  Conversation: { bg: "rgba(6,182,212,0.1)", border: "rgba(6,182,212,0.28)", text: "#0E7490" },
  Document: { bg: "var(--green-light)", border: "var(--green-border)", text: "var(--green-text)" },
  Knowledge: { bg: "var(--amber-light)", border: "var(--amber-border)", text: "var(--amber-text)" },
};

export default function Home({ onNavigate }) {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [convs, setConvs] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [investigations, setInvestigations] = useState([]);
  const [convSearch, setConvSearch] = useState("");
  const [invSearch, setInvSearch] = useState("");

  useEffect(() => {
    api.getConversations().then((d) => setConvs(d.conversations || [])).catch(() => {});
    api.getTemplates().then((d) => setTemplates(d.templates || [])).catch(() => {});
    api.getInvestigations().then((d) => setInvestigations(d.investigations || [])).catch(() => {});
  }, []);

  const executeSearch = async (searchTerm) => {
    const q = (searchTerm || query).trim();
    if (!q) return;
    setLoading(true);
    setResults(null);
    try {
      const d = await api.omniSearch({ query: q });
      setResults(d);
    } catch (err) {
      setResults({ error: err.message || "Search query failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handlePillClick = (item) => {
    if (onNavigate) {
      onNavigate("workspace", item.query || item.label);
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const searchItems = Array.isArray(results?.results)
    ? results.results
    : Array.isArray(results?.flatResults)
    ? results.flatResults
    : Array.isArray(results?.results?.all)
    ? results.results.all
    : [];

  const firstName = user?.display_name?.split(" ")[0] || "there";

  return (
    <div
      style={{
        background: "var(--bg-main, #FAF9F5)",
        color: "var(--text-primary, #1C1917)",
        height: "100%",
        overflowY: "auto",
        padding: "36px 32px 64px",
      }}
    >
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        {/* Clean, Light Editorial Greeting Header */}
        <header
          id="tour-hero-banner"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
                fontSize: 11.5,
                color: "var(--text-muted, #6B6760)",
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  background: "rgba(212, 98, 43, 0.1)",
                  color: "#B84D19",
                  padding: "2px 8px",
                  borderRadius: 999,
                  fontWeight: 600,
                }}
              >
                {user?.role || "SAP Consultant"}
              </span>
              <span>S/4HANA 2023 FPS02 · Plant 1000</span>
              <span>·</span>
              <span style={{ color: "#15803D", fontWeight: 600 }}>Read-Only Safe</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img
                src="/nexus-logo.jpg"
                alt="Nexus Logo"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 7,
                  objectFit: "cover",
                  border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                }}
              />
              <h1
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: "var(--text-primary, #1C1917)",
                  margin: 0,
                }}
              >
                {greeting()}, {firstName}
              </h1>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate("workspace", "SMQ2 Queue Jam")}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                border: "none",
                background: "#D4622B",
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>⚡ Active Case: NX-2025-0847</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate("workspace")}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                border: "1px solid var(--border-subtle, rgba(0,0,0,0.12))",
                background: "var(--bg-card, #FFFFFF)",
                color: "var(--text-primary, #1C1917)",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              New Chat →
            </button>
          </div>
        </header>

        {/* Airy Command Search Bar */}
        <section
          id="tour-search-card"
          style={{
            background: "var(--bg-card, #FFFFFF)",
            border: "1px solid var(--border-subtle, rgba(0,0,0,0.1))",
            borderRadius: 14,
            padding: "14px 16px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.03)",
            marginBottom: 20,
          }}
        >
          <form onSubmit={handleSearchSubmit} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 15, color: "var(--text-muted, #6B6760)", paddingLeft: 4 }}>🔍</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SAP Help, OSS Notes, SMQ2, PMR, tables — or jump straight into Workspace..."
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                padding: "8px 6px",
                fontSize: 14,
                color: "var(--text-primary, #1C1917)",
                outline: "none",
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => onNavigate && onNavigate("workspace", query)}
                style={{
                  padding: "7px 12px",
                  borderRadius: 8,
                  border: "1px solid rgba(212,98,43,0.3)",
                  background: "rgba(212,98,43,0.08)",
                  color: "#B84D19",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Ask in Chat →
              </button>
            )}
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                border: "none",
                background: "#1C1917",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 600,
                cursor: loading ? "wait" : "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          <div
            id="tour-quick-topics"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
              marginTop: 10,
              paddingTop: 10,
              borderTop: "1px solid var(--border-subtle, rgba(0,0,0,0.06))",
            }}
          >
            <span style={{ fontSize: 11, color: "var(--text-muted, #6B6760)", fontWeight: 600 }}>
              Quick Topics:
            </span>
            {SUGGESTED_TOPICS.map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() => handlePillClick(topic)}
                style={{
                  background: "var(--bg-surface, #FAF8F5)",
                  border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                  borderRadius: 999,
                  padding: "3px 10px",
                  fontSize: 11.5,
                  color: "var(--text-primary, #1C1917)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
                title={`Open ${topic.label} in Investigation Workspace`}
              >
                <span>{topic.label}</span>
                <span style={{ color: "#D4622B", fontSize: 10 }}>↗</span>
              </button>
            ))}
          </div>

          {results && (
            <div
              style={{
                marginTop: 14,
                borderTop: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                paddingTop: 14,
              }}
            >
              {results.error && (
                <div
                  style={{
                    background: "var(--red-light, #FEE2E2)",
                    color: "var(--red-text, #B91C1C)",
                    padding: "10px 14px",
                    borderRadius: 8,
                    fontSize: 13,
                  }}
                >
                  ⚠ {results.error}
                </div>
              )}

              {!results.error && searchItems.length === 0 && (
                <div style={{ textAlign: "center", padding: "18px 0", color: "var(--text-muted)" }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                    No exact matches in saved knowledge for &ldquo;{results.query || query}&rdquo;
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate("workspace", results.query || query)}
                    style={{
                      marginTop: 10,
                      padding: "7px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "#D4622B",
                      color: "#FFFFFF",
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    ⚡ Ask Nexus in Workspace →
                  </button>
                </div>
              )}

              {!results.error && searchItems.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11.5, fontWeight: 700, color: "var(--text-muted)" }}>
                      {searchItems.length} Result{searchItems.length > 1 ? "s" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate && onNavigate("workspace", query || searchItems[0]?.title)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#D4622B",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Open in Workspace →
                    </button>
                  </div>
                  {searchItems.map((r, i) => {
                    const catStyle = CATEGORY_STYLES[r.category] || {
                      bg: "var(--bg-surface, #FAF8F5)",
                      border: "var(--border-subtle, rgba(0,0,0,0.08))",
                      text: "var(--text-primary)",
                    };
                    return (
                      <div
                        key={r.id || i}
                        onClick={() => onNavigate && onNavigate("workspace", r.title || query)}
                        style={{
                          background: "var(--bg-surface, #FAF8F5)",
                          borderRadius: 8,
                          padding: "10px 14px",
                          border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              background: catStyle.bg,
                              border: `1px solid ${catStyle.border}`,
                              color: catStyle.text,
                              padding: "1px 7px",
                              borderRadius: 4,
                            }}
                          >
                            {r.category || "SAP Knowledge"}
                          </span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                            {r.title}
                          </span>
                        </div>
                        {(r.summary || r.snippet) && (
                          <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.45 }}>
                            {r.summary || r.snippet}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Lightweight Studio Launchers */}
        <section
          id="tour-stats-row"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 10,
            marginBottom: 20,
          }}
        >
          {QUICK_STUDIOS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onNavigate && onNavigate(st.id)}
              style={{
                textAlign: "left",
                background: "var(--bg-card, #FFFFFF)",
                border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                borderRadius: 10,
                padding: "12px 14px",
                cursor: "pointer",
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                transition: "border-color 0.15s ease, transform 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "rgba(212,98,43,0.45)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border-subtle, rgba(0,0,0,0.08))";
                e.currentTarget.style.transform = "none";
              }}
            >
              <span style={{ fontSize: 18, lineHeight: 1.2 }}>{st.icon}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary, #1C1917)" }}>
                  {st.title}
                </div>
                <div style={{ fontSize: 11.5, color: "var(--text-muted, #6B6760)", marginTop: 2, lineHeight: 1.35 }}>
                  {st.desc}
                </div>
              </div>
            </button>
          ))}
        </section>

        {/* Compact 2-Column Activity Strip */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 14,
          }}
        >
          {/* Recent Investigations */}
          <div
            style={{
              background: "var(--bg-card, #FFFFFF)",
              border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
              borderRadius: 10,
              padding: "16px 18px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h2 style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
                  Recent Investigations
                </h2>
                <span
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    background: "var(--bg-surface, #FAF8F5)",
                    padding: "1px 8px",
                    borderRadius: 999,
                  }}
                >
                  {investigations.length} · {templates.length || 10} playbooks
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate("cases")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#D4622B",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                View all →
              </button>
            </div>

            {investigations.length > 0 && (
              <input
                type="text"
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Filter cases..."
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  background: "var(--bg-surface, #FAF8F5)",
                  border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                  borderRadius: 6,
                  padding: "6px 10px",
                  fontSize: 12,
                  color: "var(--text-primary)",
                  marginBottom: 8,
                  outline: "none",
                }}
              />
            )}

            <div style={{ maxHeight: 240, overflowY: "auto" }}>
              {investigations.length === 0 ? (
                <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "6px 0" }}>
                  No investigations yet. Launch a case or start in Workspace.
                </p>
              ) : (
                investigations
                  .filter((inv) => {
                    if (!invSearch.trim()) return true;
                    const t = invSearch.toLowerCase();
                    return (
                      (inv.title || "").toLowerCase().includes(t) ||
                      (inv.case_id || "").toLowerCase().includes(t)
                    );
                  })
                  .map((inv) => (
                    <div
                      key={inv.id}
                      onClick={() => onNavigate && onNavigate("workspace", inv.title)}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 6px",
                        borderBottom: "1px solid var(--border-subtle, rgba(0,0,0,0.06))",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text-primary)" }}>
                          {inv.title}
                        </div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                          {inv.case_id} · {inv.sap_module || "SAP"}
                        </div>
                      </div>
                      <span style={{ fontSize: 11, color: "#15803D", fontWeight: 600 }}>
                        {inv.status || "Active"}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Recent Conversations */}
          <div
            style={{
              background: "var(--bg-card, #FFFFFF)",
              border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
              borderRadius: 10,
              padding: "16px 18px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h2 style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)", margin: 0 }}>
                  Recent Conversations
                </h2>
                <span
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted)",
                    background: "var(--bg-surface, #FAF8F5)",
                    padding: "1px 8px",
                    borderRadius: 999,
                  }}
                >
                  {convs.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate("workspace")}
                style={{
                  background: "none",
                  border: "none",
                  color: "#D4622B",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Open chat →
              </button>
            </div>

            {convs.length > 0 && (
              <input
                type="text"
                value={convSearch}
                onChange={(e) => setConvSearch(e.target.value)}
                placeholder="Filter sessions..."
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  background: "var(--bg-surface, #FAF8F5)",
                  border: "1px solid var(--border-subtle, rgba(0,0,0,0.08))",
                  borderRadius: 6,
                  padding: "6px 10px",
                  fontSize: 12,
                  color: "var(--text-primary)",
                  marginBottom: 8,
                  outline: "none",
                }}
              />
            )}

            <div style={{ maxHeight: 240, overflowY: "auto" }}>
              {convs.length === 0 ? (
                <p style={{ fontSize: 12.5, color: "var(--text-muted)", margin: "6px 0" }}>
                  No conversations yet. Open Workspace to start chatting.
                </p>
              ) : (
                convs
                  .filter((c) => {
                    if (!convSearch.trim()) return true;
                    const t = convSearch.toLowerCase();
                    return (
                      (c.title || "").toLowerCase().includes(t) ||
                      (c.last_message || "").toLowerCase().includes(t)
                    );
                  })
                  .map((c) => (
                    <div
                      key={c.id}
                      onClick={() => onNavigate && onNavigate("workspace", c.title)}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                        padding: "8px 6px",
                        borderBottom: "1px solid var(--border-subtle, rgba(0,0,0,0.06))",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: "var(--text-primary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {c.title}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--text-muted)", flexShrink: 0 }}>
                        {new Date(c.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
