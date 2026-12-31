import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  MessageSquarePlus,
  Monitor,
  Moon,
  Smartphone,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { useModalAccessibility } from "../lib/useModalAccessibility";
import {
  deleteCloudReviewNote,
  fetchCloudReviewNotes,
  formatReviewNotesMarkdown,
  loadLocalReviewNotes,
  REVIEW_MODE_KEY,
  saveLocalReviewNotes,
  upsertCloudReviewNote,
  type ReviewNoteType,
  type UiReviewNote,
} from "../lib/reviewNotesStore";

const NOTE_TYPES: ReviewNoteType[] = [
  "UI / Text Size Edit",
  "Suggestion",
  "Question",
  "Bug",
];

const QUICK_SECTIONS = [
  "Top Header / Nav",
  "Hero / Text Size",
  "Cards & Spacing",
  "Topic Studio",
  "Concept Dictionary",
  "Exam & CBT Simulator",
  "Opportunities & Events",
  "Admin / Portal",
  "Dark Mode Colors",
];

export function ReviewNotesOverlay({
  theme,
  onToggleTheme,
  desktopPreview,
  onToggleDesktopPreview,
  onHideReviewMode,
}: {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  desktopPreview: boolean;
  onToggleDesktopPreview: () => void;
  onHideReviewMode: () => void;
}) {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notes, setNotes] = useState<UiReviewNote[]>(() => loadLocalReviewNotes());
  const [noteType, setNoteType] = useState<ReviewNoteType>("UI / Text Size Edit");
  const [sectionTag, setSectionTag] = useState<string>("Hero / Text Size");
  const [commentText, setCommentText] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">("open");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");

  const drawerRef = useModalAccessibility(drawerOpen, () => setDrawerOpen(false));

  const syncFromCloud = useCallback(async () => {
    const cloudNotes = await fetchCloudReviewNotes();
    if (!cloudNotes) return;
    setNotes((prev) => {
      const merged = new Map<string, UiReviewNote>();
      prev.forEach((n) => merged.set(n.id, n));
      cloudNotes.forEach((n) => merged.set(n.id, n));
      const next = Array.from(merged.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      saveLocalReviewNotes(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (drawerOpen) {
      void syncFromCloud();
    }
  }, [drawerOpen, syncFromCloud]);

  const openCount = useMemo(() => notes.filter((n) => n.status === "open").length, [notes]);
  const filteredNotes = useMemo(() => {
    if (statusFilter === "all") return notes;
    return notes.filter((n) => n.status === statusFilter);
  }, [notes, statusFilter]);

  const currentRoute = `${location.pathname}${location.search || ""}`;

  const handleAddNote = async () => {
    const clean = commentText.trim();
    if (!clean) {
      setFeedback("Write or dictate a short note before saving.");
      return;
    }
    const width = window.innerWidth;
    const height = window.innerHeight;
    const viewportMode: UiReviewNote["viewportMode"] = desktopPreview
      ? "Desktop Preview"
      : width <= 900
      ? "Mobile"
      : "Desktop";

    const nextNote: UiReviewNote = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `note_${Date.now()}`,
      route: currentRoute || "/",
      viewportMode,
      viewportSize: `${width}×${height}`,
      theme,
      noteType,
      sectionTag: sectionTag.trim() || "General Layout",
      commentText: clean,
      status: "open",
      createdAt: new Date().toISOString(),
    };

    const synced = await upsertCloudReviewNote(nextNote);
    const savedNote = { ...nextNote, synced };
    setNotes((prev) => {
      const updated = [savedNote, ...prev];
      saveLocalReviewNotes(updated);
      return updated;
    });
    setCommentText("");
    setFeedback(synced ? "Saved locally & synced to Admin cloud." : "Saved on this device — use Copy Brief to share anytime.");
  };

  const handleToggleStatus = async (note: UiReviewNote) => {
    const updatedNote: UiReviewNote = {
      ...note,
      status: note.status === "open" ? "resolved" : "open",
    };
    await upsertCloudReviewNote(updatedNote);
    setNotes((prev) => {
      const next = prev.map((n) => (n.id === note.id ? updatedNote : n));
      saveLocalReviewNotes(next);
      return next;
    });
  };

  const handleDeleteNote = async (noteId: string) => {
    await deleteCloudReviewNote(noteId);
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== noteId);
      saveLocalReviewNotes(next);
      return next;
    });
  };

  const handleCopyMarkdown = async () => {
    const md = formatReviewNotesMarkdown(notes);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setFeedback("Copied Markdown brief — paste directly into Antigravity chat.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setFeedback("Clipboard blocked; tap Download .md instead.");
    }
  };

  const handleDownloadMarkdown = () => {
    const md = formatReviewNotesMarkdown(notes);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `terramatrix-review-${new Date().toISOString().slice(0, 10)}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const pillZoom = desktopPreview ? 2.1 : 1;

  return (
    <>
      {/* Compact Floating Review Pill */}
      <div
        style={{
          position: "fixed",
          right: 12,
          bottom: 14,
          zIndex: 1200,
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: 6,
          borderRadius: 999,
          background: "var(--tm3-primary)",
          color: "#ffffff",
          border: "1px solid rgba(255,255,255,0.22)",
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.28)",
          transform: pillZoom !== 1 ? `scale(${pillZoom})` : undefined,
          transformOrigin: "bottom right",
        }}
      >
        <button
          type="button"
          onClick={onToggleDesktopPreview}
          aria-label={desktopPreview ? "Switch back to Mobile view" : "Switch to Desktop view on phone"}
          title={desktopPreview ? "Switch back to Mobile view" : "Preview Desktop 1280px layout on phone"}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            borderRadius: 999,
            border: "none",
            padding: "6px 10px",
            fontSize: "0.74rem",
            fontWeight: 700,
            cursor: "pointer",
            background: desktopPreview ? "var(--tm3-lime)" : "rgba(255,255,255,0.14)",
            color: desktopPreview ? "#0c2019" : "#ffffff",
          }}
        >
          {desktopPreview ? <Smartphone size={14} aria-hidden="true" /> : <Monitor size={14} aria-hidden="true" />}
          <span>{desktopPreview ? "Mobile View" : "Desktop View"}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          style={{
            display: "grid",
            placeItems: "center",
            width: 30,
            height: 30,
            borderRadius: "50%",
            border: "none",
            cursor: "pointer",
            background: "rgba(255,255,255,0.14)",
            color: "#ffffff",
          }}
        >
          {theme === "dark" ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open UI Review Notes Drawer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            borderRadius: 999,
            border: "none",
            padding: "6px 12px",
            fontSize: "0.76rem",
            fontWeight: 800,
            cursor: "pointer",
            background: "var(--tm3-lime)",
            color: "#0c2019",
          }}
        >
          <MessageSquarePlus size={14} aria-hidden="true" />
          <span>Review Note{openCount > 0 ? ` (${openCount})` : ""}</span>
        </button>
      </div>

      {/* Review Drawer Modal */}
      {drawerOpen && (
        <div
          className="tm3-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
          style={{ zIndex: 1300 }}
        >
          <div
            ref={drawerRef as React.RefObject<HTMLDivElement>}
            className="tm3-modal"
            role="dialog"
            aria-modal="true"
            aria-label="TerraMatrix UI Review Notes"
            style={{
              maxWidth: 640,
              width: "min(96vw, 640px)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: 20,
              display: "grid",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
              <div>
                <span className="tm3-eyebrow" style={{ margin: 0 }}>Live Review Pin</span>
                <h2 style={{ margin: "2px 0 0", fontSize: "1.15rem", color: "var(--tm3-ink)" }}>
                  Add UI Edit, Question or Suggestion
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: "0.76rem", color: "var(--tm3-text-soft)" }}>
                  Page: <code>#{currentRoute}</code> · Screen:{" "}
                  <strong>{desktopPreview ? "Desktop Preview" : window.innerWidth <= 900 ? "Mobile" : "Desktop"} ({window.innerWidth}×{window.innerHeight})</strong> ·{" "}
                  Theme: <strong>{theme}</strong>
                </p>
              </div>
              <button
                type="button"
                aria-label="Close Review Drawer"
                onClick={() => setDrawerOpen(false)}
                style={{
                  border: "1px solid var(--tm3-border)",
                  background: "var(--tm3-surface)",
                  color: "var(--tm3-ink)",
                  borderRadius: 8,
                  width: 34,
                  height: 34,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Composer */}
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: "var(--tm3-surface-muted)",
                border: "1px solid var(--tm3-border)",
                display: "grid",
                gap: 10,
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
                <label className="tm3-field">
                  <span>Type</span>
                  <select value={noteType} onChange={(e) => setNoteType(e.target.value as ReviewNoteType)}>
                    {NOTE_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="tm3-field">
                  <span>Tab / Section</span>
                  <input
                    list="tm3-review-sections"
                    value={sectionTag}
                    onChange={(e) => setSectionTag(e.target.value)}
                    placeholder="e.g. Hero / Dictionary / Exam Tabs"
                  />
                  <datalist id="tm3-review-sections">
                    {QUICK_SECTIONS.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </label>
              </div>

              <label className="tm3-field">
                <span>Comment / Change Request / Question</span>
                <textarea
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Describe what should look bigger/smaller, moved, reworded, or ask any question..."
                />
              </label>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="tm3-button tm3-button--outline"
                    style={{ fontSize: "0.74rem", minHeight: 30, padding: "4px 10px" }}
                    onClick={onToggleDesktopPreview}
                  >
                    {desktopPreview ? <Smartphone size={13} aria-hidden="true" /> : <Monitor size={13} aria-hidden="true" />}
                    {desktopPreview ? "Back to Mobile" : "Try Desktop (1280px)"}
                  </button>
                  <button
                    type="button"
                    className="tm3-button tm3-button--outline"
                    style={{ fontSize: "0.74rem", minHeight: 30, padding: "4px 10px" }}
                    onClick={onToggleTheme}
                  >
                    {theme === "dark" ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
                    {theme === "dark" ? "Light" : "Dark"}
                  </button>
                </div>
                <button
                  type="button"
                  className="tm3-button tm3-button--dark"
                  style={{ fontSize: "0.8rem", minHeight: 36, padding: "6px 16px" }}
                  onClick={() => void handleAddNote()}
                >
                  Save Note
                </button>
              </div>

              {feedback && (
                <div role="status" style={{ fontSize: "0.76rem", color: "var(--tm3-primary-ink)", fontWeight: 700 }}>
                  {feedback}
                </div>
              )}
            </div>

            {/* Export Actions + Filter */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(["open", "resolved", "all"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`tm3-button ${statusFilter === tab ? "tm3-button--dark" : "tm3-button--outline"}`}
                    style={{ fontSize: "0.74rem", minHeight: 28, padding: "3px 10px", textTransform: "capitalize" }}
                  >
                    {tab} ({tab === "all" ? notes.length : notes.filter((n) => n.status === tab).length})
                  </button>
                ))}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="tm3-button tm3-button--outline"
                  style={{ fontSize: "0.74rem", minHeight: 28, padding: "3px 10px" }}
                  onClick={() => void handleCopyMarkdown()}
                >
                  {copied ? <Check size={13} aria-hidden="true" /> : <ClipboardCopy size={13} aria-hidden="true" />}
                  {copied ? "Copied" : "Copy Brief"}
                </button>
                <button
                  type="button"
                  className="tm3-button tm3-button--outline"
                  style={{ fontSize: "0.74rem", minHeight: 28, padding: "3px 10px" }}
                  onClick={handleDownloadMarkdown}
                >
                  <Download size={13} aria-hidden="true" /> Download .md
                </button>
              </div>
            </div>

            {/* Saved Notes List */}
            <div style={{ display: "grid", gap: 8 }}>
              {filteredNotes.length === 0 ? (
                <div style={{ fontSize: "0.8rem", color: "var(--tm3-text-soft)", textAlign: "center", padding: 14 }}>
                  No notes in this view yet. Add a note above while browsing any page or tab.
                </div>
              ) : (
                filteredNotes.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: 12,
                      borderRadius: 10,
                      background: "var(--tm3-surface-muted)",
                      border: "1px solid var(--tm3-border)",
                      display: "grid",
                      gap: 6,
                      opacity: n.status === "resolved" ? 0.72 : 1,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
                      <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "var(--tm3-primary-ink)" }}>
                        [{n.noteType}] · #{n.route} · {n.sectionTag}
                      </span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => void handleToggleStatus(n)}
                          aria-label={n.status === "open" ? "Mark note resolved" : "Reopen note"}
                          style={{
                            border: "1px solid var(--tm3-border)",
                            background: "var(--tm3-surface)",
                            color: "var(--tm3-ink)",
                            borderRadius: 6,
                            padding: "2px 8px",
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <CheckCircle2 size={12} aria-hidden="true" />
                          {n.status === "open" ? "Resolve" : "Reopen"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteNote(n.id)}
                          aria-label="Delete note"
                          style={{
                            border: "1px solid var(--tm3-border)",
                            background: "var(--tm3-surface)",
                            color: "var(--tm3-danger)",
                            borderRadius: 6,
                            padding: "2px 6px",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={12} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--tm3-ink)", lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                      {n.commentText}
                    </p>
                    <small style={{ fontSize: "0.68rem", color: "var(--tm3-text-soft)" }}>
                      {n.viewportMode} ({n.viewportSize}) · {n.theme} · {n.synced ? "Cloud synced" : "Device local"}
                    </small>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--tm3-border)", paddingTop: 10 }}>
              <span style={{ fontSize: "0.72rem", color: "var(--tm3-text-soft)" }}>
                Tip: Enable via <code>?review=1</code> or Admin Login anytime.
              </span>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem(REVIEW_MODE_KEY);
                  } catch {
                    // ignore
                  }
                  setDrawerOpen(false);
                  onHideReviewMode();
                }}
                style={{
                  border: "none",
                  background: "none",
                  color: "var(--tm3-text-soft)",
                  textDecoration: "underline",
                  fontSize: "0.74rem",
                  cursor: "pointer",
                }}
              >
                Hide Review Bar on This Device
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
