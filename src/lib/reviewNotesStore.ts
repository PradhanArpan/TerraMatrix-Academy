import { getAdminToken, isSupabaseConfigured, supabase } from "./supabaseClientAdapter";

export type ReviewNoteType = "UI / Text Size Edit" | "Suggestion" | "Question" | "Bug";

export type UiReviewNote = {
  id: string;
  route: string;
  viewportMode: "Mobile" | "Desktop Preview" | "Desktop";
  viewportSize: string;
  theme: "light" | "dark";
  noteType: ReviewNoteType;
  sectionTag: string;
  commentText: string;
  status: "open" | "resolved";
  createdAt: string;
  synced?: boolean;
};

const STORAGE_KEY = "terramatrix_ui_review_notes";
export const REVIEW_MODE_KEY = "terramatrix_review_mode_enabled";

export function loadLocalReviewNotes(): UiReviewNote[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UiReviewNote[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalReviewNotes(notes: UiReviewNote[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota issues
  }
}

export async function fetchCloudReviewNotes(): Promise<UiReviewNote[] | null> {
  if (!isSupabaseConfigured() || !supabase || !getAdminToken()) return null;
  try {
    const { data, error } = await supabase
      .from("ui_review_notes")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error || !Array.isArray(data)) return null;
    return data.map((row) => ({
      id: String(row.id),
      route: String(row.route || "/"),
      viewportMode:
        row.viewport_mode === "Desktop Preview" || row.viewport_mode === "Desktop"
          ? row.viewport_mode
          : "Mobile",
      viewportSize: String(row.viewport_size || ""),
      theme: row.theme === "dark" ? "dark" : "light",
      noteType: (row.note_type as ReviewNoteType) || "UI / Text Size Edit",
      sectionTag: String(row.section_tag || "General Layout"),
      commentText: String(row.comment_text || ""),
      status: row.status === "resolved" ? "resolved" : "open",
      createdAt: String(row.created_at || new Date().toISOString()),
      synced: true,
    }));
  } catch {
    return null;
  }
}

export async function upsertCloudReviewNote(note: UiReviewNote): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !getAdminToken()) return false;
  try {
    const { error } = await supabase.from("ui_review_notes").upsert({
      id: note.id,
      route: note.route,
      viewport_mode: note.viewportMode,
      viewport_size: note.viewportSize,
      theme: note.theme,
      note_type: note.noteType,
      section_tag: note.sectionTag,
      comment_text: note.commentText,
      status: note.status,
      created_at: note.createdAt,
    });
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCloudReviewNote(noteId: string): Promise<void> {
  if (!isSupabaseConfigured() || !supabase || !getAdminToken()) return;
  try {
    await supabase.from("ui_review_notes").delete().eq("id", noteId);
  } catch {
    // Silent fallback to local deletion
  }
}

export function formatReviewNotesMarkdown(notes: UiReviewNote[]): string {
  const openNotes = notes.filter((n) => n.status === "open");
  const resolvedNotes = notes.filter((n) => n.status === "resolved");
  const lines: string[] = [
    "# TerraMatrix Academy — UI Review & Edit Notes",
    `Generated: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`,
    `Open Notes: ${openNotes.length} | Resolved: ${resolvedNotes.length}`,
    "",
  ];

  const renderGroup = (title: string, list: UiReviewNote[]) => {
    if (list.length === 0) return;
    lines.push(`## ${title}`, "");
    list.forEach((n, idx) => {
      lines.push(
        `### ${idx + 1}. [${n.noteType}] Route: \`#${n.route}\` · Section: ${n.sectionTag}`,
        `- **Screen:** ${n.viewportMode} (${n.viewportSize}) · **Theme:** ${n.theme} · **When:** ${new Date(n.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
        `- **Comment:** ${n.commentText.trim()}`,
        ""
      );
    });
  };

  renderGroup("Open Items", openNotes);
  renderGroup("Resolved Items", resolvedNotes);

  if (notes.length === 0) {
    lines.push("_No review notes captured yet._");
  }
  return lines.join("\n");
}
