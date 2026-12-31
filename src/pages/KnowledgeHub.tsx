import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Calculator,
  ExternalLink,
  FileCode,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Badge, EmptyState, Metric, PageIntro } from "../components/Ui";
import { MathText } from "../components/MathText";
import { TopicStudioWorkspace } from "../components/TopicStudioWorkspace";
import { useModalAccessibility } from "../lib/useModalAccessibility";
import {
  AUTO_CALCULATORS,
  DISCIPLINE_TRACKS,
  loadGlossaries,
  loadHandbooks,
  loadStudyCodes,
  type AutoCalculator,
  type GlossaryItem,
  type HandbookItem,
  type StudyCodeItem,
} from "../lib/knowledgeHubData";
import { DEFAULT_TOPIC_STUDIO_PACKS } from "../lib/topicStudioData";

type WorkspaceMode = "studio" | "dictionary" | "codes" | "handbooks" | "calculators";

const AZ_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function KnowledgeHub() {
  const [mode, setMode] = useState<WorkspaceMode>("studio");
  const [selectedStudioSlug, setSelectedStudioSlug] = useState<string>(DEFAULT_TOPIC_STUDIO_PACKS[0].slug);

  const [selectedBranch, setSelectedBranch] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeLetter, setActiveLetter] = useState<string>("All");

  const [studyCodes, setStudyCodes] = useState<StudyCodeItem[]>([]);
  const [handbooks, setHandbooks] = useState<HandbookItem[]>([]);
  const [glossaries, setGlossaries] = useState<GlossaryItem[]>([]);
  const [activeTermId, setActiveTermId] = useState<string>("");

  const [selectedCode, setSelectedCode] = useState<StudyCodeItem | null>(null);
  const [selectedHandbook, setSelectedHandbook] = useState<HandbookItem | null>(null);

  const codeModalRef = useModalAccessibility(Boolean(selectedCode), () => setSelectedCode(null));
  const handbookModalRef = useModalAccessibility(Boolean(selectedHandbook), () => setSelectedHandbook(null));

  const [activeCalcId, setActiveCalcId] = useState<string>(AUTO_CALCULATORS[0]?.id || "mannings_flow");
  const [calcInputs, setCalcInputs] = useState<Record<string, number>>({});

  useEffect(() => {
    setStudyCodes(loadStudyCodes());
    setHandbooks(loadHandbooks());
    const loadedTerms = loadGlossaries();
    setGlossaries(loadedTerms);
    if (loadedTerms.length > 0) setActiveTermId(loadedTerms[0].id);
  }, []);

  const activeCalculator = useMemo(
    () => AUTO_CALCULATORS.find((c: AutoCalculator) => c.id === activeCalcId) || AUTO_CALCULATORS[0],
    [activeCalcId]
  );

  useEffect(() => {
    if (!activeCalculator) return;
    const defaults: Record<string, number> = {};
    activeCalculator.inputs.forEach((inp) => {
      defaults[inp.key] = inp.defaultValue;
    });
    setCalcInputs(defaults);
  }, [activeCalculator]);

  const calcOutput = useMemo(
    () => (activeCalculator ? activeCalculator.calculate(calcInputs) : null),
    [activeCalculator, calcInputs]
  );

  const filteredDictionary = useMemo(() => {
    return glossaries.filter((g) => {
      const matchBranch = selectedBranch === "All" || g.branch === selectedBranch;
      const matchLetter =
        activeLetter === "All" || g.term.trim().toUpperCase().startsWith(activeLetter);
      const matchQ =
        !searchQuery.trim() ||
        `${g.term} ${g.symbol || ""} ${g.department} ${g.specialization} ${g.definition}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase());
      return matchBranch && matchLetter && matchQ;
    });
  }, [glossaries, selectedBranch, activeLetter, searchQuery]);

  const activeTerm = useMemo(
    () =>
      filteredDictionary.find((t) => t.id === activeTermId) ||
      filteredDictionary[0] ||
      null,
    [filteredDictionary, activeTermId]
  );

  const filteredCodes = useMemo(
    () =>
      studyCodes.filter((c) => {
        const matchBranch = selectedBranch === "All" || c.branch === selectedBranch;
        const matchQ =
          !searchQuery.trim() ||
          `${c.codeName} ${c.title} ${c.scopeSummary} ${c.standardBody}`
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase());
        return matchBranch && matchQ;
      }),
    [studyCodes, selectedBranch, searchQuery]
  );

  const filteredHandbooks = useMemo(
    () =>
      handbooks.filter((h) => {
        const matchBranch = selectedBranch === "All" || h.branch === selectedBranch;
        const matchQ =
          !searchQuery.trim() ||
          `${h.title} ${h.authorOrBody} ${h.description}`
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase());
        return matchBranch && matchQ;
      }),
    [handbooks, selectedBranch, searchQuery]
  );

  const openStudioPack = (slug?: string) => {
    if (slug && DEFAULT_TOPIC_STUDIO_PACKS.some((p) => p.slug === slug)) {
      setSelectedStudioSlug(slug);
    }
    setMode("studio");
  };

  return (
    <main>
      <PageIntro
        eyebrow="Interactive Learning & Reference Workspace"
        title="Knowledge Hub"
        description="Multi-modal Topic Studio with visual concept maps, grounded Q&A tutor, active-recall flashcards, dynamic concept dictionary, standard codes and calculation tools."
        aside={
          <Metric
            value={`${DEFAULT_TOPIC_STUDIO_PACKS.length} Studio Packs`}
            label={`${glossaries.length} Concepts · ${studyCodes.length} Codes`}
            helper="Briefs · Visual Maps · Tutor"
          />
        }
      />

      <section className="tm3-shell" style={{ marginBottom: 64 }}>
        <div className="tm3-exam-shell">
          {/* Left Navigation & Discipline Rail */}
          <aside className="tm3-exam-rail" aria-label="Knowledge Hub navigation">
            <div>
              <div style={{ fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--tm3-text-soft)", marginBottom: 8 }}>
                Study Workspace
              </div>
              <nav className="tm3-exam-rail__nav">
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${mode === "studio" ? "is-active" : ""}`}
                  onClick={() => setMode("studio")}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Sparkles size={15} aria-hidden="true" /> Topic Studio & Tutor
                  </span>
                  <span>{DEFAULT_TOPIC_STUDIO_PACKS.length}</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${mode === "dictionary" ? "is-active" : ""}`}
                  onClick={() => setMode("dictionary")}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <BookOpen size={15} aria-hidden="true" /> Concept Dictionary
                  </span>
                  <span>{glossaries.length}</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${mode === "codes" ? "is-active" : ""}`}
                  onClick={() => setMode("codes")}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <FileCode size={15} aria-hidden="true" /> Standards & Codes
                  </span>
                  <span>{studyCodes.length}</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${mode === "handbooks" ? "is-active" : ""}`}
                  onClick={() => setMode("handbooks")}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <BookMarked size={15} aria-hidden="true" /> Reference Handbooks
                  </span>
                  <span>{handbooks.length}</span>
                </button>
                <button
                  type="button"
                  className={`tm3-exam-rail__btn ${mode === "calculators" ? "is-active" : ""}`}
                  onClick={() => setMode("calculators")}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Calculator size={15} aria-hidden="true" /> Formula Calculators
                  </span>
                  <span>{AUTO_CALCULATORS.length}</span>
                </button>
              </nav>
            </div>

            {mode !== "studio" && mode !== "calculators" && (
              <div style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 14 }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--tm3-text-soft)", marginBottom: 8 }}>
                  Discipline Focus
                </div>
                <div style={{ display: "grid", gap: 4 }}>
                  <button
                    type="button"
                    className={`tm3-exam-rail__btn ${selectedBranch === "All" ? "is-active" : ""}`}
                    style={{ fontSize: "0.78rem", padding: "7px 10px" }}
                    onClick={() => setSelectedBranch("All")}
                  >
                    <span>All Disciplines</span>
                  </button>
                  {DISCIPLINE_TRACKS.map((track) => (
                    <button
                      key={track.branch}
                      type="button"
                      className={`tm3-exam-rail__btn ${selectedBranch === track.branch ? "is-active" : ""}`}
                      style={{ fontSize: "0.78rem", padding: "7px 10px" }}
                      onClick={() => setSelectedBranch(track.branch)}
                    >
                      <span>{track.label.split("&")[0].trim()}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Right Main Pane */}
          <div style={{ minWidth: 0, display: "grid", gap: 16 }}>
            {mode === "studio" && (
              <TopicStudioWorkspace
                packs={DEFAULT_TOPIC_STUDIO_PACKS}
                selectedSlug={selectedStudioSlug}
                onSelectSlug={setSelectedStudioSlug}
              />
            )}

            {/* DYNAMIC REACT CONCEPT DICTIONARY */}
            {mode === "dictionary" && (
              <div style={{ display: "grid", gap: 14 }}>
                <div className="tm3-paper-sheet" style={{ gap: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                        Dynamic Concept Dictionary
                      </h2>
                      <p style={{ margin: "2px 0 0", fontSize: "0.8rem", color: "var(--tm3-text-soft)" }}>
                        Instant search across symbols, governing equations, SI units and exam traps.
                      </p>
                    </div>
                    <div style={{ minWidth: 0, flex: "1 1 240px", maxWidth: "100%" }}>
                      <div style={{ position: "relative" }}>
                        <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--tm3-text-soft)" }} />
                        <input
                          type="text"
                          aria-label="Search concept dictionary"
                          placeholder="Search term, symbol, formula..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          style={{ paddingLeft: 30, height: 34, fontSize: "0.8rem", width: "100%", borderRadius: 8 }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* A-Z Index Bar */}
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
                      className={`tm3-button ${activeLetter === "All" ? "tm3-button--dark" : "tm3-button--outline"}`}
                      style={{ minHeight: 26, padding: "2px 9px", fontSize: "0.72rem" }}
                      onClick={() => setActiveLetter("All")}
                    >
                      All
                    </button>
                    {AZ_LETTERS.filter((ltr) =>
                      glossaries.some((g) => g.term.trim().toUpperCase().startsWith(ltr))
                    ).map((ltr) => (
                      <button
                        key={ltr}
                        type="button"
                        className={`tm3-button ${activeLetter === ltr ? "tm3-button--dark" : "tm3-button--outline"}`}
                        style={{ minHeight: 26, padding: "2px 8px", fontSize: "0.72rem" }}
                        onClick={() => setActiveLetter(ltr)}
                      >
                        {ltr}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredDictionary.length === 0 ? (
                  <EmptyState icon="book" title="No dictionary entries matched" description="Clear A–Z filter or search keyword." />
                ) : (
                  <div className="tm3-exam-shell" style={{ gap: 14 }}>
                    <div className="tm3-paper-sheet" style={{ gap: 6, padding: 12, minWidth: 0 }}>
                      {filteredDictionary.map((term) => {
                        const isSelected = term.id === activeTerm?.id;
                        return (
                          <button
                            key={term.id}
                            type="button"
                            onClick={() => setActiveTermId(term.id)}
                            className={`tm3-viva-prompt ${isSelected ? "is-selected" : ""}`}
                            style={{
                              width: "100%",
                              textAlign: "left",
                              padding: "10px 12px",
                              borderRadius: 8,
                              background: isSelected ? "var(--tm3-primary)" : "var(--tm3-surface)",
                              color: isSelected ? "#ffffff" : "var(--tm3-ink)",
                              border: isSelected ? "1px solid var(--tm3-primary)" : "1px solid var(--tm3-border)",
                              cursor: "pointer",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                              <strong style={{ fontSize: "0.84rem", display: "block" }}>{term.term}</strong>
                              <span style={{ fontSize: "0.7rem", opacity: 0.85 }}>{term.department}</span>
                            </div>
                            {term.symbol && (
                              <Badge tone={isSelected ? "gold" : "neutral"}>{term.symbol}</Badge>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {activeTerm && (
                      <article className="tm3-paper-sheet" style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                          <div>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                              <Badge tone="green">{activeTerm.branch}</Badge>
                              {activeTerm.siUnit && <Badge>Unit: {activeTerm.siUnit}</Badge>}
                            </div>
                            <h3 style={{ margin: 0, fontSize: "1.22rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                              {activeTerm.term}
                            </h3>
                            <span style={{ fontSize: "0.78rem", color: "var(--tm3-primary-ink)", fontWeight: 700 }}>
                              {activeTerm.department} · {activeTerm.specialization}
                            </span>
                          </div>
                        </div>

                        <p style={{ margin: 0, fontSize: "0.94rem", lineHeight: 1.65, color: "var(--tm3-ink)" }}>
                          <MathText text={activeTerm.definition} />
                        </p>

                        {activeTerm.formula && (
                          <div style={{ padding: 14, borderRadius: 10, background: "var(--tm3-primary-soft)", border: "1px solid var(--tm3-border-strong)", color: "var(--tm3-primary-ink)", minWidth: 0, maxWidth: "100%", overflowX: "auto" }}>
                            <strong style={{ display: "block", fontSize: "0.72rem", textTransform: "uppercase", marginBottom: 4 }}>
                              Governing Equation
                            </strong>
                            <MathText text={activeTerm.formula} />
                          </div>
                        )}

                        {activeTerm.misconception && (
                          <div style={{ padding: 12, borderRadius: 10, background: "var(--tm3-danger-soft)", border: "1px solid var(--tm3-border)", display: "flex", gap: 8, alignItems: "flex-start", fontSize: "0.84rem", color: "var(--tm3-ink)", minWidth: 0 }}>
                            <AlertTriangle size={16} color="var(--tm3-danger)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                            <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                              <strong>Common Trap: </strong>
                              <MathText text={activeTerm.misconception} />
                            </div>
                          </div>
                        )}

                        <div style={{ fontSize: "0.84rem", color: "var(--tm3-text-soft)", lineHeight: 1.55, overflowWrap: "anywhere" }}>
                          <strong>Applied Significance:</strong> {activeTerm.significance}
                        </div>

                        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", borderTop: "1px solid var(--tm3-border)", paddingTop: 12 }}>
                          {activeTerm.studioSlug && (
                            <button
                              type="button"
                              className="tm3-button tm3-button--dark"
                              style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.8rem" }}
                              onClick={() => openStudioPack(activeTerm.studioSlug)}
                            >
                              <Sparkles size={14} aria-hidden="true" /> Open in Topic Studio
                            </button>
                          )}
                          <Link
                            to="/exam-prep"
                            className="tm3-button tm3-button--outline"
                            style={{ minHeight: 36, padding: "6px 14px", fontSize: "0.8rem" }}
                          >
                            Practise PYQs & Bank <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                        </div>
                      </article>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* STANDARDS & STUDY CODES */}
            {mode === "codes" && (
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                    Design Codes & Standard Specifications
                  </h2>
                  <input
                    type="text"
                    aria-label="Search codes and standards"
                    placeholder="Search code (IS 456, IRC...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ height: 34, fontSize: "0.8rem", width: 240, borderRadius: 8, paddingInline: 10 }}
                  />
                </div>

                <div className="tm3-opp-list">
                  {filteredCodes.map((code) => (
                    <article key={code.id} className="tm3-opp-row">
                      <div className="tm3-opp-row__main">
                        <div className="tm3-opp-row__top">
                          <Badge tone="green">{code.standardBody}</Badge>
                          <Badge>{code.department}</Badge>
                        </div>
                        <h3 className="tm3-opp-row__title">{code.codeName} — {code.title}</h3>
                        <p className="tm3-opp-row__desc">{code.scopeSummary}</p>
                      </div>
                      <div className="tm3-opp-row__col">
                        <span className="tm3-opp-row__label">Key Clauses</span>
                        <strong style={{ color: "var(--tm3-primary-ink)" }}>{code.keyClauses.length} Indexed</strong>
                      </div>
                      <div className="tm3-opp-row__col">
                        <span className="tm3-opp-row__label">Discipline</span>
                        <strong style={{ color: "var(--tm3-ink)" }}>{code.branch.split("&")[0].trim()}</strong>
                      </div>
                      <div className="tm3-opp-row__action">
                        <button
                          type="button"
                          className="tm3-button tm3-button--dark"
                          style={{ minHeight: 34, padding: "6px 12px", fontSize: "0.78rem", whiteSpace: "nowrap" }}
                          onClick={() => setSelectedCode(code)}
                        >
                          Inspect Clauses
                        </button>
                      </div>
                    </article>
                  ))}
                  {filteredCodes.length === 0 && (
                    <EmptyState icon="book" title="No codes matched" description="Broaden your discipline filter or search query." />
                  )}
                </div>
              </div>
            )}

            {/* TECHNICAL HANDBOOKS */}
            {mode === "handbooks" && (
              <div style={{ display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: "1.18rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                    Reference Handbooks & Formula Digests
                  </h2>
                  <input
                    type="text"
                    aria-label="Search handbooks"
                    placeholder="Search handbook title or focus..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ height: 34, fontSize: "0.8rem", width: 240, borderRadius: 8, paddingInline: 10 }}
                  />
                </div>

                <div className="tm3-opp-list">
                  {filteredHandbooks.map((hb) => (
                    <article key={hb.id} className="tm3-opp-row">
                      <div className="tm3-opp-row__main">
                        <div className="tm3-opp-row__top">
                          <Badge tone="gold">{hb.edition}</Badge>
                          <span style={{ fontSize: "0.74rem", color: "var(--tm3-primary-ink)", fontWeight: 700 }}>{hb.authorOrBody}</span>
                        </div>
                        <h3 className="tm3-opp-row__title">{hb.title}</h3>
                        <p className="tm3-opp-row__desc">{hb.description}</p>
                      </div>
                      <div className="tm3-opp-row__col">
                        <span className="tm3-opp-row__label">Chapters</span>
                        <strong style={{ color: "var(--tm3-primary-ink)" }}>{hb.chapters.length} Chapters</strong>
                      </div>
                      <div className="tm3-opp-row__col">
                        <span className="tm3-opp-row__label">Read Time</span>
                        <strong style={{ color: "var(--tm3-ink)" }}>{hb.readTime}</strong>
                      </div>
                      <div className="tm3-opp-row__action">
                        <button
                          type="button"
                          className="tm3-button tm3-button--dark"
                          style={{ minHeight: 34, padding: "6px 12px", fontSize: "0.78rem", whiteSpace: "nowrap" }}
                          onClick={() => setSelectedHandbook(hb)}
                        >
                          Open Summary
                        </button>
                      </div>
                    </article>
                  ))}
                  {filteredHandbooks.length === 0 && (
                    <EmptyState icon="book" title="No handbooks matched" description="Broaden your discipline filter or search query." />
                  )}
                </div>
              </div>
            )}

            {/* INTERACTIVE FORMULA CALCULATORS */}
            {mode === "calculators" && activeCalculator && (
              <div style={{ display: "grid", gap: 14 }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {AUTO_CALCULATORS.map((calc: AutoCalculator) => (
                    <button
                      key={calc.id}
                      type="button"
                      className={`tm3-button ${activeCalcId === calc.id ? "tm3-button--dark" : "tm3-button--outline"}`}
                      style={{ minHeight: 34, padding: "6px 12px", fontSize: "0.78rem" }}
                      onClick={() => setActiveCalcId(calc.id)}
                    >
                      {calc.name}
                    </button>
                  ))}
                </div>

                <div className="tm3-paper-sheet">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                    <div>
                      <Badge tone="green">{activeCalculator.branch}</Badge>
                      <h2 style={{ margin: "6px 0 2px", fontSize: "1.22rem", fontWeight: 800, color: "var(--tm3-ink)" }}>
                        {activeCalculator.name}
                      </h2>
                      <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--tm3-text-soft)" }}>
                        {activeCalculator.description}
                      </p>
                    </div>
                    <div style={{ padding: "6px 12px", borderRadius: 8, background: "var(--tm3-surface-muted)", fontFamily: "monospace", fontSize: "0.8rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                      {activeCalculator.formula}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
                    {activeCalculator.inputs.map((inp) => (
                      <div key={inp.key} className="tm3-field" style={{ margin: 0 }}>
                        <label style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", fontWeight: 700 }}>
                          <span>{inp.label}</span>
                          <span style={{ color: "var(--tm3-text-soft)" }}>[{inp.unit}]</span>
                        </label>
                        <input
                          type="number"
                          step={inp.step || 0.01}
                          value={calcInputs[inp.key] ?? inp.defaultValue}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setCalcInputs((prev) => ({ ...prev, [inp.key]: Number.isNaN(val) ? 0 : val }));
                          }}
                          style={{ height: 36, fontSize: "0.86rem" }}
                        />
                      </div>
                    ))}
                  </div>

                  {calcOutput && (
                    <div style={{ padding: 16, borderRadius: 12, background: "var(--tm3-primary-soft)", border: "1px solid var(--tm3-border-strong)", display: "grid", gap: 10 }}>
                      <div>
                        <span style={{ fontSize: "0.72rem", fontWeight: 800, textTransform: "uppercase", color: "var(--tm3-primary-ink)" }}>
                          {calcOutput.resultLabel}
                        </span>
                        <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "var(--tm3-ink)" }}>
                          {calcOutput.value} <span style={{ fontSize: "1rem", fontWeight: 700 }}>{calcOutput.unit}</span>
                        </div>
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: "0.82rem", color: "var(--tm3-ink)", display: "grid", gap: 4 }}>
                        {calcOutput.steps.map((s: string, idx: number) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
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

            <div style={{ overflowY: "auto", padding: "16px 0", display: "grid", gap: 14 }}>
              <div style={{ padding: 12, borderRadius: 10, background: "var(--tm3-surface-muted)", fontSize: "0.84rem", lineHeight: 1.5 }}>
                <strong>Scope & Objective:</strong> {selectedCode.scopeSummary}
              </div>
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
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <strong style={{ color: "var(--tm3-primary-ink)", fontSize: "0.84rem" }}>Clause {clause.clause}</strong>
                    <strong style={{ fontSize: "0.88rem", color: "var(--tm3-ink)" }}>{clause.title}</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--tm3-text)", lineHeight: 1.5 }}>{clause.summary}</p>
                </div>
              ))}
            </div>

            <div className="tm3-modal__actions" style={{ borderTop: "1px solid var(--tm3-border)", paddingTop: 14 }}>
              <button className="tm3-button tm3-button--outline" type="button" onClick={() => setSelectedCode(null)}>
                Close Reader
              </button>
              <a href={selectedCode.verifiableRefUrl} target="_blank" rel="noopener noreferrer" className="tm3-button tm3-button--dark" style={{ gap: 6 }}>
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

            <div style={{ overflowY: "auto", padding: "16px 0", display: "grid", gap: 14 }}>
              <div style={{ padding: 12, borderRadius: 10, background: "var(--tm3-surface-muted)", fontSize: "0.84rem", lineHeight: 1.5 }}>
                {selectedHandbook.description}
              </div>
              {selectedHandbook.keyFormulas.length > 0 && (
                <div style={{ display: "grid", gap: 6 }}>
                  <strong style={{ fontSize: "0.88rem" }}>Key Equations:</strong>
                  {selectedHandbook.keyFormulas.map((f, idx) => (
                    <div key={idx} style={{ padding: "8px 12px", borderRadius: 8, background: "var(--tm3-primary-soft)", fontFamily: "monospace", fontSize: "0.82rem", fontWeight: 700, color: "var(--tm3-primary-ink)" }}>
                      {f}
                    </div>
                  ))}
                </div>
              )}
              {selectedHandbook.chapters.map((ch, idx) => (
                <div key={idx} style={{ padding: 12, borderRadius: 10, background: "var(--tm3-surface)", border: "1px solid var(--tm3-border)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <strong style={{ fontSize: "0.88rem", color: "var(--tm3-ink)" }}>{ch.title}</strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)" }}>Pages {ch.pages}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--tm3-text)", lineHeight: 1.45 }}>{ch.summary}</p>
                </div>
              ))}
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
