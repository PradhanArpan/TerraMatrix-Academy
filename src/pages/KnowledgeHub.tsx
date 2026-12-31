import { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Calculator,
  ExternalLink,
  FileCode,
  FileText,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, EmptyState, Metric, PageIntro } from "../components/Ui";
import { useModalAccessibility } from "../lib/useModalAccessibility";
import {
  ENGINEERING_BRANCHES,
  AUTO_CALCULATORS,
  loadStudyCodes,
  loadHandbooks,
  loadGlossaries,
  type StudyCodeItem,
  type HandbookItem,
  type GlossaryItem,
  type AutoCalculator,
} from "../lib/knowledgeHubData";

type HubTab = "codes" | "handbooks" | "calculators" | "glossary";

export default function KnowledgeHub() {
  const [activeTab, setActiveTab] = useState<HubTab>("codes");
  const [selectedBranch, setSelectedBranch] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [studyCodes, setStudyCodes] = useState<StudyCodeItem[]>([]);
  const [handbooks, setHandbooks] = useState<HandbookItem[]>([]);
  const [glossaries, setGlossaries] = useState<GlossaryItem[]>([]);

  const [selectedCode, setSelectedCode] = useState<StudyCodeItem | null>(null);
  const [selectedHandbook, setSelectedHandbook] = useState<HandbookItem | null>(null);

  const codeModalRef = useModalAccessibility(Boolean(selectedCode), () => setSelectedCode(null));
  const handbookModalRef = useModalAccessibility(Boolean(selectedHandbook), () => setSelectedHandbook(null));

  const [activeCalcId, setActiveCalcId] = useState<string>(AUTO_CALCULATORS[0]?.id || "mannings_flow");
  const [calcInputs, setCalcInputs] = useState<Record<string, number>>({});

  useEffect(() => {
    setStudyCodes(loadStudyCodes());
    setHandbooks(loadHandbooks());
    setGlossaries(loadGlossaries());
  }, []);

  const activeCalculator = useMemo(() => {
    return AUTO_CALCULATORS.find((c: AutoCalculator) => c.id === activeCalcId) || AUTO_CALCULATORS[0];
  }, [activeCalcId]);

  useEffect(() => {
    if (activeCalculator) {
      const defaults: Record<string, number> = {};
      activeCalculator.inputs.forEach((inp: { key: string; defaultValue: number }) => {
        defaults[inp.key] = inp.defaultValue;
      });
      setCalcInputs(defaults);
    }
  }, [activeCalculator]);

  const calcOutput = useMemo(() => {
    if (!activeCalculator) return null;
    return activeCalculator.calculate(calcInputs);
  }, [activeCalculator, calcInputs]);

  const filteredCodes = useMemo(() => {
    return studyCodes.filter((c) => {
      const matchBranch = selectedBranch === "All" || c.branch === selectedBranch;
      const matchQ =
        !searchQuery.trim() ||
        `${c.codeName} ${c.title} ${c.scopeSummary} ${c.standardBody}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchBranch && matchQ;
    });
  }, [studyCodes, selectedBranch, searchQuery]);

  const filteredHandbooks = useMemo(() => {
    return handbooks.filter((h) => {
      const matchBranch = selectedBranch === "All" || h.branch === selectedBranch;
      const matchQ =
        !searchQuery.trim() ||
        `${h.title} ${h.authorOrBody} ${h.description}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchBranch && matchQ;
    });
  }, [handbooks, selectedBranch, searchQuery]);

  const filteredGlossary = useMemo(() => {
    return glossaries.filter((g) => {
      const matchBranch = selectedBranch === "All" || g.branch === selectedBranch;
      const matchQ =
        !searchQuery.trim() ||
        `${g.term} ${g.department} ${g.specialization} ${g.definition}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchBranch && matchQ;
    });
  }, [glossaries, selectedBranch, searchQuery]);

  const sections: Array<{
    key: HubTab;
    title: string;
    subtitle: string;
    count: number;
    icon: typeof FileCode;
  }> = [
    {
      key: "codes",
      title: "Codes & Standards",
      subtitle: "BIS, IRC, Eurocode & ASTM key design clauses",
      count: studyCodes.length,
      icon: FileCode,
    },
    {
      key: "handbooks",
      title: "Technical Handbooks",
      subtitle: "Chapter summaries, design aids & key equations",
      count: handbooks.length,
      icon: BookMarked,
    },
    {
      key: "calculators",
      title: "Engineering Calculators",
      subtitle: "Manning's flow, moment, buckling & Reynolds tools",
      count: AUTO_CALCULATORS.length,
      icon: Calculator,
    },
    {
      key: "glossary",
      title: "Engineering Glossary",
      subtitle: "Cross-disciplinary definitions, formulas & SI units",
      count: glossaries.length,
      icon: BookOpen,
    },
  ];

  return (
    <main>
      <PageIntro
        eyebrow="Engineering Reference Vault"
        title="Knowledge Hub"
        description="Structured engineering codes of practice, technical handbooks, interactive calculation tools and technical glossaries—kept focused for study and field design."
        aside={
          <div style={{ display: "grid", gap: 10 }}>
            <Metric value="100% Open" label="Reference access" helper="Standards · Handbooks · Calculators" />
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--tm3-muted)", fontWeight: 700 }}>
              <Sparkles size={14} style={{ color: "var(--tm3-lime)" }} /> Verified Engineering Design Reference
            </div>
          </div>
        }
      />

      <section className="tm3-shell" style={{ marginBottom: 60 }}>
        {/* 2x2 Section Cards Switcher */}
        <div
          role="tablist"
          aria-label="Knowledge Hub reference tools"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 12,
            marginBottom: 24,
          }}
        >
          {sections.map((section) => {
            const Icon = section.icon;
            const active = activeTab === section.key;
            return (
              <button
                key={section.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(section.key)}
                style={{
                  textAlign: "left",
                  padding: "16px 18px",
                  borderRadius: 14,
                  border: active ? "2px solid var(--tm3-primary-ink)" : "1px solid var(--tm3-border)",
                  background: active ? "var(--tm3-primary-soft)" : "var(--tm3-surface)",
                  color: "var(--tm3-ink)",
                  cursor: "pointer",
                  display: "grid",
                  gap: 6,
                  boxShadow: "var(--tm3-shadow-sm)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <span
                    style={{
                      display: "inline-grid",
                      placeItems: "center",
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      background: "var(--tm3-surface)",
                      color: "var(--tm3-primary-ink)",
                      border: "1px solid var(--tm3-border)",
                    }}
                  >
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <Badge tone={active ? "green" : "neutral"}>{section.count} entries</Badge>
                </div>
                <strong style={{ fontSize: "0.98rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                  {section.title}
                </strong>
                <span style={{ fontSize: "0.78rem", color: "var(--tm3-text-soft)", lineHeight: 1.4 }}>
                  {section.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filters & Search Row */}
        {activeTab !== "calculators" && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 14,
              marginBottom: 24,
            }}
          >
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--tm3-text-soft)", marginRight: 4 }}>
                Branch:
              </span>
              <button
                type="button"
                className={`tm3-button ${selectedBranch === "All" ? "tm3-button--dark" : "tm3-button--ghost"}`}
                onClick={() => setSelectedBranch("All")}
                style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
              >
                All Branches
              </button>
              {ENGINEERING_BRANCHES.map((b: string) => (
                <button
                  key={b}
                  type="button"
                  className={`tm3-button ${selectedBranch === b ? "tm3-button--dark" : "tm3-button--ghost"}`}
                  onClick={() => setSelectedBranch(b)}
                  style={{ fontSize: "0.76rem", padding: "4px 10px", minHeight: 28 }}
                >
                  {b.split("&")[0].trim()}
                </button>
              ))}
            </div>

            <div style={{ minWidth: 260 }}>
              <div style={{ position: "relative" }}>
                <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: 30, height: 34, fontSize: "0.8rem", width: "100%", borderRadius: 8 }}
                />
              </div>
            </div>
          </div>
        )}

        {/* CALCULATORS */}
        {activeTab === "calculators" && activeCalculator && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20, alignItems: "flex-start" }}>
            <div style={{ display: "grid", gap: 6, background: "var(--tm3-surface)", padding: 14, borderRadius: 14, border: "1px solid var(--tm3-border)" }}>
              <span className="tm3-eyebrow" style={{ marginBottom: 6, display: "block" }}>
                Interactive Calculators
              </span>
              {AUTO_CALCULATORS.map((calc: AutoCalculator) => (
                <button
                  key={calc.id}
                  type="button"
                  className={`tm3-button ${activeCalcId === calc.id ? "tm3-button--dark" : "tm3-button--ghost"}`}
                  onClick={() => setActiveCalcId(calc.id)}
                  style={{ justifyContent: "flex-start", textAlign: "left", padding: "10px 12px", minHeight: "auto", fontSize: "0.82rem" }}
                >
                  <div style={{ width: "100%" }}>
                    <div style={{ fontWeight: 700 }}>{calc.name}</div>
                    <small style={{ fontSize: "0.7rem", opacity: 0.85, display: "block" }}>{calc.branch}</small>
                  </div>
                </button>
              ))}
            </div>

            <div
              style={{
                gridColumn: "span 2",
                borderRadius: 16,
                background: "var(--tm3-surface)",
                border: "1px solid var(--tm3-border)",
                padding: 24,
                boxShadow: "var(--tm3-shadow-sm)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
                <div>
                  <Badge tone="green">{activeCalculator.branch}</Badge>
                  <h2 style={{ margin: "6px 0 2px", fontSize: "1.3rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                    {activeCalculator.name}
                  </h2>
                  <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--tm3-text-soft)" }}>
                    {activeCalculator.description}
                  </p>
                </div>
                <div style={{ padding: "6px 12px", borderRadius: 8, background: "var(--tm3-surface-muted)", fontFamily: "monospace", fontSize: "0.82rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                  {activeCalculator.formula}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, margin: "20px 0" }}>
                {activeCalculator.inputs.map((inp: { key: string; label: string; unit: string; defaultValue: number; step?: number }) => (
                  <div key={inp.key} className="tm3-field" style={{ margin: 0 }}>
                    <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 700 }}>
                      <span>{inp.label}</span>
                      <span style={{ color: "var(--tm3-text-soft)" }}>[{inp.unit}]</span>
                    </label>
                    <input
                      type="number"
                      step={inp.step || 0.01}
                      value={calcInputs[inp.key] ?? inp.defaultValue}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setCalcInputs((prev) => ({ ...prev, [inp.key]: isNaN(val) ? 0 : val }));
                      }}
                      style={{ height: 38, fontSize: "0.88rem" }}
                    />
                    <small style={{ fontSize: "0.7rem", color: "var(--tm3-text-soft)" }}>
                      Default: {inp.defaultValue} {inp.unit}
                    </small>
                  </div>
                ))}
              </div>

              {calcOutput && (
                <div style={{ padding: 20, borderRadius: 14, background: "var(--tm3-primary-soft)", border: "1px solid var(--tm3-border-strong)", marginTop: 20 }}>
                  <div>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 800, color: "var(--tm3-primary-ink)", display: "block" }}>
                      Computed Result ({calcOutput.resultLabel})
                    </span>
                    <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--tm3-primary-ink)", marginTop: 2 }}>
                      {calcOutput.value} <span style={{ fontSize: "1.1rem", fontWeight: 600 }}>{calcOutput.unit}</span>
                    </div>
                  </div>

                  {calcOutput.steps && calcOutput.steps.length > 0 && (
                    <div style={{ marginTop: 14, borderTop: "1px dashed var(--tm3-border-strong)", paddingTop: 12 }}>
                      <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--tm3-ink)", display: "block", marginBottom: 6 }}>
                        Breakdown & Derived Values:
                      </span>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.8rem", color: "var(--tm3-text)", display: "grid", gap: 4 }}>
                        {calcOutput.steps.map((det: string, idx: number) => (
                          <li key={idx}>{det}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CODES */}
        {activeTab === "codes" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                Authoritative Engineering Codes of Practice
              </h2>
              <span style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
                Showing {filteredCodes.length} national & international standards
              </span>
            </div>

            {filteredCodes.map((item) => (
              <article
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 16,
                  padding: "16px 20px",
                  borderRadius: 12,
                  background: "var(--tm3-surface)",
                  border: "1px solid var(--tm3-border)",
                  boxShadow: "var(--tm3-shadow-sm)",
                }}
              >
                <div style={{ flex: "1 1 450px", minWidth: 260 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <Badge tone="green">{item.standardBody}</Badge>
                    <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                      {item.branch} · {item.department}
                    </span>
                  </div>
                  <h3 style={{ margin: "0 0 4px", fontSize: "1.08rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                    {item.codeName}: {item.title}
                  </h3>
                  <p style={{ margin: "0 0 8px", fontSize: "0.82rem", color: "var(--tm3-text-soft)", lineHeight: 1.45 }}>
                    {item.scopeSummary}
                  </p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {item.keyClauses.slice(0, 3).map((cl, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: "0.7rem",
                          background: "var(--tm3-surface-muted)",
                          padding: "2px 8px",
                          borderRadius: 6,
                          fontWeight: 600,
                          color: "var(--tm3-text)",
                        }}
                      >
                        {cl.clause}: {cl.title}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="tm3-button tm3-button--gold"
                    onClick={() => setSelectedCode(item)}
                    style={{ fontSize: "0.8rem", padding: "8px 16px", minHeight: 36 }}
                  >
                    <FileText size={14} /> Read Key Clauses
                  </button>
                  <a
                    href={item.verifiableRefUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tm3-button tm3-button--outline"
                    style={{ fontSize: "0.8rem", padding: "8px 12px", minHeight: 36 }}
                    title="View official publisher catalog entry"
                  >
                    <ExternalLink size={14} /> Official Ref
                  </a>
                </div>
              </article>
            ))}

            {filteredCodes.length === 0 && (
              <EmptyState icon="book" title="No study codes found" description="Try switching branches or clearing your search filter." />
            )}
          </div>
        )}

        {/* HANDBOOKS */}
        {activeTab === "handbooks" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                Standard Engineering Handbooks & Design Aids
              </h2>
              <span style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
                Showing {filteredHandbooks.length} authoritative design handbooks
              </span>
            </div>

            {filteredHandbooks.map((item) => (
              <article
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 16,
                  padding: "16px 20px",
                  borderRadius: 12,
                  background: "var(--tm3-surface)",
                  border: "1px solid var(--tm3-border)",
                  boxShadow: "var(--tm3-shadow-sm)",
                }}
              >
                <div style={{ flex: "1 1 450px", minWidth: 260 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <Badge tone="green">{item.edition}</Badge>
                    <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                      {item.authorOrBody} · {item.branch}
                    </span>
                  </div>
                  <h3 style={{ margin: "0 0 4px", fontSize: "1.08rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: "0 0 8px", fontSize: "0.82rem", color: "var(--tm3-text-soft)", lineHeight: 1.45 }}>
                    {item.description}
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", fontSize: "0.72rem", color: "var(--tm3-text-soft)" }}>
                    <span><strong>Department:</strong> {item.department}</span>
                    <span>•</span>
                    <span><strong>Reference Duration:</strong> {item.readTime}</span>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="tm3-button tm3-button--gold"
                    onClick={() => setSelectedHandbook(item)}
                    style={{ fontSize: "0.8rem", padding: "8px 16px", minHeight: 36 }}
                  >
                    <BookOpen size={14} /> View Handbook Summary
                  </button>
                </div>
              </article>
            ))}

            {filteredHandbooks.length === 0 && (
              <EmptyState icon="book" title="No handbooks found" description="Try switching branches or clearing your search filter." />
            )}
          </div>
        )}

        {/* GLOSSARY */}
        {activeTab === "glossary" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, flexWrap: "wrap", gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                Cross-Disciplinary Engineering Glossaries
              </h2>
              <span style={{ fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
                Showing {filteredGlossary.length} defined terms with formulas & SI units
              </span>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              {filteredGlossary.map((item) => (
                <article
                  key={item.id}
                  style={{
                    padding: "16px 20px",
                    borderRadius: 12,
                    background: "var(--tm3-surface)",
                    border: "1px solid var(--tm3-border)",
                    boxShadow: "var(--tm3-shadow-sm)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 10, marginBottom: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "var(--tm3-primary-ink)" }}>
                        {item.term}
                      </h3>
                      <Badge tone="neutral">{item.department} → {item.specialization}</Badge>
                    </div>
                    {item.siUnit && (
                      <span style={{ fontSize: "0.78rem", color: "var(--tm3-text-soft)", fontFamily: "monospace", background: "var(--tm3-surface-muted)", padding: "2px 8px", borderRadius: 6 }}>
                        SI Unit: <strong>{item.siUnit}</strong>
                      </span>
                    )}
                  </div>

                  <p style={{ margin: "0 0 10px", fontSize: "0.85rem", color: "var(--tm3-ink)", lineHeight: 1.5 }}>
                    {item.definition}
                  </p>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, fontSize: "0.8rem" }}>
                    {item.formula ? (
                      <div style={{ fontFamily: "monospace", color: "var(--tm3-primary-ink)", fontWeight: 700, background: "var(--tm3-primary-soft)", padding: "4px 10px", borderRadius: 6 }}>
                        {item.formula}
                      </div>
                    ) : <span />}
                    <div style={{ color: "var(--tm3-text-soft)", fontSize: "0.75rem" }}>
                      <strong>Significance:</strong> {item.significance}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredGlossary.length === 0 && (
              <EmptyState icon="book" title="No glossary terms found" description="Try switching branches or clearing your search filter." />
            )}
          </div>
        )}
      </section>

      {/* STUDY CODE CLAUSES MODAL */}
      {selectedCode && (
        <div
          className="tm3-modal-backdrop"
          style={{ zIndex: 6200 }}
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCode(null);
          }}
        >
          <div
            ref={codeModalRef}
            className="tm3-modal"
            style={{ maxWidth: 800, maxHeight: "88vh", display: "flex", flexDirection: "column" }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedCode.codeName}
          >
            <div className="tm3-modal__head" style={{ borderBottom: "1px solid var(--tm3-border)", paddingBottom: 12 }}>
              <div>
                <span className="tm3-eyebrow">{selectedCode.standardBody} Reference</span>
                <h2 style={{ fontSize: "1.2rem", margin: "4px 0 0" }}>{selectedCode.codeName}: {selectedCode.title}</h2>
              </div>
              <button className="tm3-modal__close" type="button" onClick={() => setSelectedCode(null)} aria-label="Close study code modal">
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div style={{ overflowY: "auto", padding: "16px 0", display: "grid", gap: 16 }}>
              <div style={{ padding: 12, borderRadius: 10, background: "var(--tm3-surface-muted)", fontSize: "0.84rem", lineHeight: 1.5 }}>
                <strong>Scope & Code Objective:</strong> {selectedCode.scopeSummary}
              </div>

              <h3 style={{ margin: "4px 0 0", fontSize: "0.95rem", fontWeight: 800 }}>
                Essential Provisions & Critical Engineering Clauses
              </h3>

              <div style={{ display: "grid", gap: 12 }}>
                {selectedCode.keyClauses.map((clause, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      background: "var(--tm3-surface)",
                      border: "1px solid var(--tm3-border)",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <span style={{ fontWeight: 800, color: "var(--tm3-primary-ink)", fontSize: "0.85rem" }}>
                        Clause {clause.clause}
                      </span>
                      <strong style={{ fontSize: "0.88rem", color: "var(--tm3-ink)" }}>
                        {clause.title}
                      </strong>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--tm3-text)", lineHeight: 1.5 }}>
                      {clause.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="tm3-modal__actions" style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 14 }}>
              <button className="tm3-button tm3-button--outline" type="button" onClick={() => setSelectedCode(null)}>
                Close Reader
              </button>
              <a
                href={selectedCode.verifiableRefUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tm3-button tm3-button--dark"
                style={{ gap: 6 }}
              >
                Official Reference <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* HANDBOOK SUMMARY MODAL */}
      {selectedHandbook && (
        <div
          className="tm3-modal-backdrop"
          style={{ zIndex: 6200 }}
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedHandbook(null);
          }}
        >
          <div
            ref={handbookModalRef}
            className="tm3-modal"
            style={{ maxWidth: 800, maxHeight: "88vh", display: "flex", flexDirection: "column" }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedHandbook.title}
          >
            <div className="tm3-modal__head" style={{ borderBottom: "1px solid var(--tm3-border)", paddingBottom: 12 }}>
              <div>
                <span className="tm3-eyebrow">{selectedHandbook.authorOrBody}</span>
                <h2 style={{ fontSize: "1.2rem", margin: "4px 0 0" }}>{selectedHandbook.title}</h2>
              </div>
              <button className="tm3-modal__close" type="button" onClick={() => setSelectedHandbook(null)} aria-label="Close handbook modal">
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div style={{ overflowY: "auto", padding: "16px 0", display: "grid", gap: 16 }}>
              <div style={{ padding: 12, borderRadius: 10, background: "var(--tm3-surface-muted)", fontSize: "0.84rem", lineHeight: 1.5 }}>
                {selectedHandbook.description}
              </div>

              {selectedHandbook.keyFormulas && selectedHandbook.keyFormulas.length > 0 && (
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "0.92rem", fontWeight: 800 }}>Key Equations & Formula Cards:</h3>
                  <div style={{ display: "grid", gap: 6 }}>
                    {selectedHandbook.keyFormulas.map((f, idx) => (
                      <div key={idx} style={{ padding: "8px 12px", borderRadius: 8, background: "var(--tm3-primary-soft)", fontFamily: "monospace", fontSize: "0.82rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                        {f}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 style={{ margin: "4px 0 0", fontSize: "0.95rem", fontWeight: 800 }}>
                Chapter Summaries & Design Tables
              </h3>

              <div style={{ display: "grid", gap: 10 }}>
                {selectedHandbook.chapters.map((ch, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: "var(--tm3-surface)",
                      border: "1px solid var(--tm3-border)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <strong style={{ fontSize: "0.88rem", color: "var(--tm3-ink)" }}>{ch.title}</strong>
                      <span style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)" }}>Pages {ch.pages}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--tm3-text)", lineHeight: 1.45 }}>
                      {ch.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="tm3-modal__actions" style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 14 }}>
              <button className="tm3-button tm3-button--outline" type="button" onClick={() => setSelectedHandbook(null)}>
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
