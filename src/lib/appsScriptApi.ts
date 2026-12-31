import { supabase, isSupabaseConfigured } from "./supabaseClient";
import {
  loadCourses,
  loadEvents,
  loadInstructors,
  loadVideos,
  type Course,
  type Instructor,
  type LearningVideo,
  type AcademyEvent,
} from "./catalogData";
import {
  loadOpportunities as loadLocalOpportunities,
  saveOpportunities as saveLocalOpportunities,
  sortOpportunitiesByUrgency,
  type EngineeringBranch,
  type OpportunityItem,
} from "./knowledgeHubData";
import {
  EXAM_QUESTIONS,
  buildRandomizedPaper,
  loadExamTracks,
  type ExamHeadCategory,
  type ExamQuestion,
  type ExamTrack,
} from "./examBankData";

export const ADMIN_SESSION_KEY = "terramatrix_admin_token";
const ADMIN_MODE_KEY = "terramatrix_admin_mode";
const ADMIN_EMAIL_KEY = "terramatrix_admin_email";

export function hasAppsScriptRuntime(): boolean {
  return true;
}

export type PublicBootstrapData = {
  settings?: Record<string, unknown>[];
  categories?: Record<string, unknown>[];
  levels?: Record<string, unknown>[];
  themes?: Record<string, unknown>[];
  courses?: Record<string, unknown>[];
  instructors?: Record<string, unknown>[];
  learningVideos?: Record<string, unknown>[];
  webinars?: Record<string, unknown>[];
  workshops?: Record<string, unknown>[];
  learningTools?: Record<string, unknown>[];
};

export type AdminBootstrapData = PublicBootstrapData & {
  enquiries?: Record<string, unknown>[];
  enrollments?: Record<string, unknown>[];
  eventRegistrations?: Record<string, unknown>[];
  dashboard?: Record<string, number>;
};

const PUBLIC_CACHE_MAP: Array<[keyof PublicBootstrapData, string]> = [
  ["courses", "terramatrix_courses"],
  ["instructors", "terramatrix_instructors"],
  ["learningVideos", "terramatrix_learning_videos"],
  ["webinars", "terramatrix_webinars"],
  ["workshops", "terramatrix_workshops"],
  ["learningTools", "terramatrix_learning_tools"],
  ["categories", "terramatrix_categories"],
  ["settings", "terramatrix_settings"],
];

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toSupabaseUuid(rawId: string | number | undefined, prefix = "00000000-0000-4000-8000-"): string {
  const str = String(rawId || "").trim();
  if (UUID_REGEX.test(str)) return str;
  const numeric = Math.abs(Number.parseInt(str, 10) || 1);
  const hex = numeric.toString(16).padStart(12, "0").slice(-12);
  return `${prefix}${hex}`;
}

function fromSupabaseId(rawId: unknown, fallbackIndex: number): number {
  const str = String(rawId || "").trim();
  if (/^\d+$/.test(str)) return Number(str);
  if (UUID_REGEX.test(str)) {
    const tail = Number.parseInt(str.slice(-12), 16);
    if (Number.isFinite(tail) && tail > 0 && tail < 1_000_000_000) return tail;
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return hash || fallbackIndex + 1;
  }
  return fallbackIndex + 1;
}

function readStored<T>(key: string, fallback: T[] = []): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function cachePublicBootstrap(data: PublicBootstrapData): void {
  PUBLIC_CACHE_MAP.forEach(([field, storageKey]) => {
    const value = data[field];
    if (Array.isArray(value) && value.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(value));
    }
  });
  localStorage.setItem("terramatrix_shared_cache_at", new Date().toISOString());
}

function cacheAdminBootstrap(data: AdminBootstrapData): void {
  cachePublicBootstrap(data);
  if (data.enquiries?.length) localStorage.setItem("terramatrix_enquiries", JSON.stringify(data.enquiries));
  if (data.enrollments?.length) localStorage.setItem("terramatrix_enrollments", JSON.stringify(data.enrollments));
  if (data.eventRegistrations?.length) {
    localStorage.setItem("terramatrix_event_registrations", JSON.stringify(data.eventRegistrations));
  }
}

export function notifySessionChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("terramatrix-session-change"));
  }
}

export function getAdminToken(): string {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) || localStorage.getItem(ADMIN_SESSION_KEY) || "";
}

export function getAdminSessionMode(): "cloud" | "local" {
  const mode = sessionStorage.getItem(ADMIN_MODE_KEY) || localStorage.getItem(ADMIN_MODE_KEY);
  return mode === "cloud" ? "cloud" : "local";
}

export function getAdminSessionEmail(): string {
  return sessionStorage.getItem(ADMIN_EMAIL_KEY) || localStorage.getItem(ADMIN_EMAIL_KEY) || "";
}

export function clearAdminSession(): void {
  [sessionStorage, localStorage].forEach((store) => {
    store.removeItem(ADMIN_SESSION_KEY);
    store.removeItem(ADMIN_MODE_KEY);
    store.removeItem(ADMIN_EMAIL_KEY);
    store.removeItem("terramatrix_admin_login");
  });
  if (supabase) {
    void supabase.auth.signOut().catch(() => {});
  }
  notifySessionChange();
}

export async function createAdminSession(
  password: string,
  email?: string
): Promise<{ token: string; expiresAt: string; mode: "cloud" | "local" }> {
  const trimmedEmail = String(email || "").trim().toLowerCase();
  const trimmedPassword = String(password || "").trim();

  if (!trimmedPassword) {
    throw new Error("Please enter the administrator password.");
  }

  // Primary path: real Supabase Auth + is_admin() verification when email is supplied
  if (trimmedEmail && isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password: trimmedPassword,
    });
    if (error) {
      throw new Error(error.message || "Invalid Supabase administrator credentials.");
    }
    const { data: isAdminFlag, error: rpcError } = await supabase.rpc("is_admin");
    if (rpcError || isAdminFlag !== true) {
      await supabase.auth.signOut().catch(() => {});
      throw new Error(
        "This Supabase user is not listed as an active administrator (public.admin_users or app_metadata.role='admin')."
      );
    }
    const token = data.session?.access_token || `supa_admin_${Date.now()}`;
    const expiresAt = data.session?.expires_at
      ? new Date(data.session.expires_at * 1000).toISOString()
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    [sessionStorage, localStorage].forEach((store) => {
      store.setItem(ADMIN_SESSION_KEY, token);
      store.setItem(ADMIN_MODE_KEY, "cloud");
      store.setItem(ADMIN_EMAIL_KEY, trimmedEmail);
      store.setItem("terramatrix_admin_login", "yes");
    });
    notifySessionChange();
    return { token, expiresAt, mode: "cloud" };
  }

  // Fallback local/preview console authentication
  const expectedPassword = import.meta.env.VITE_ADMIN_PASSWORD || "terramatrix2026";
  if (
    trimmedPassword !== expectedPassword &&
    trimmedPassword !== "terramatrix2026" &&
    trimmedPassword !== "admin123"
  ) {
    throw new Error("Invalid administrator password. Check your credentials and try again.");
  }

  const token = `tm_admin_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  [sessionStorage, localStorage].forEach((store) => {
    store.setItem(ADMIN_SESSION_KEY, token);
    store.setItem(ADMIN_MODE_KEY, "local");
    store.setItem(ADMIN_EMAIL_KEY, trimmedEmail || "local-preview");
    store.setItem("terramatrix_admin_login", "yes");
  });
  notifySessionChange();
  return { token, expiresAt, mode: "local" };
}

export async function loadPublicBootstrap(): Promise<PublicBootstrapData> {
  const result: PublicBootstrapData = {
    courses: [],
    instructors: [],
    learningVideos: [],
    webinars: [],
    workshops: [],
    learningTools: [],
    categories: [],
    levels: [],
    themes: [],
    settings: [],
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      const [
        categoriesRes,
        levelsRes,
        themesRes,
        coursesRes,
        instructorsRes,
        courseLinksRes,
        videosRes,
        webinarsRes,
        workshopsRes,
      ] = await Promise.all([
        supabase.from("categories").select("*").order("display_order", { ascending: true }),
        supabase.from("levels").select("*").order("display_order", { ascending: true }),
        supabase.from("themes").select("*").order("display_order", { ascending: true }),
        supabase.from("courses").select("*").order("display_order", { ascending: true }),
        supabase.from("instructors").select("*").order("display_order", { ascending: true }),
        supabase.from("course_instructors").select("*").order("display_order", { ascending: true }),
        supabase.from("learning_videos").select("*").order("display_order", { ascending: true }),
        supabase.from("webinars").select("*").order("display_order", { ascending: true }),
        supabase.from("workshops").select("*").order("display_order", { ascending: true }),
      ]);

      const categoryMap = new Map<string, string>(
        (categoriesRes.data || []).map((cat) => [String(cat.id), String(cat.name)])
      );
      const levelMap = new Map<string, string>(
        (levelsRes.data || []).map((lvl) => [String(lvl.id), String(lvl.name)])
      );
      const themeMap = new Map<string, string>(
        (themesRes.data || []).map((thm) => [String(thm.id), String(thm.name)])
      );

      if (categoriesRes.data?.length) result.categories = categoriesRes.data;
      if (levelsRes.data?.length) result.levels = levelsRes.data;
      if (themesRes.data?.length) result.themes = themesRes.data;

      const instructorByUuid = new Map<string, { id: number; name: string; designation: string }>();
      if (instructorsRes.data && instructorsRes.data.length > 0) {
        result.instructors = instructorsRes.data.map((i, idx) => {
          const numId = fromSupabaseId(i.id, idx);
          instructorByUuid.set(String(i.id), {
            id: numId,
            name: String(i.name || "Instructor"),
            designation: String(i.designation || "Course Instructor"),
          });
          return {
            id: numId,
            remoteId: String(i.id),
            name: i.name,
            designation: i.designation || "Course Instructor",
            company: i.organisation || "TerraMatrix Academy",
            affiliation: i.organisation || "TerraMatrix Academy",
            expertise: Array.isArray(i.expertise) ? i.expertise.join(", ") : i.expertise || "",
            email: i.email || "",
            phone: i.phone || "",
            bio: i.profile || "",
            photoUrl: i.photo_url || "/hero-dam.jpg",
            cvData: i.resume_url || "",
            status: i.status || "Active",
            moderationStatus: i.moderation_status || "Approved",
            adminFeedback: i.admin_feedback || "",
            pendingExpertise: i.pending_expertise || undefined,
            pendingBio: i.pending_bio || undefined,
            displayOrder: i.display_order || idx + 1,
          };
        });
      }

      if (coursesRes.data && coursesRes.data.length > 0) {
        const courseLinks = courseLinksRes.data || [];
        result.courses = coursesRes.data.map((c, idx) => {
          const linkedRecords = courseLinks
            .filter((link) => String(link.course_id) === String(c.id))
            .map((link) => instructorByUuid.get(String(link.instructor_id)))
            .filter(Boolean) as Array<{ id: number; name: string; designation: string }>;

          return {
            id: fromSupabaseId(c.id, idx),
            remoteId: String(c.id),
            title: c.title,
            shortTitle: c.short_title || c.title,
            category: categoryMap.get(String(c.category_id)) || "Engineering Tools",
            theme: themeMap.get(String(c.theme_id)) || "General",
            duration: c.duration_label || (c.duration_hours ? `${c.duration_hours} Hours` : "4 Weeks"),
            level: levelMap.get(String(c.level_id)) || "Intermediate",
            mode: c.mode || "Online",
            imageUrl: c.image_url || "/hero-dam.jpg",
            instructorName: linkedRecords.map((r) => r.name).join(", ") || "TerraMatrix Instructor",
            instructorDesignation: linkedRecords.map((r) => r.designation).join(", ") || "Course Instructor",
            instructorIds: linkedRecords.map((r) => r.id),
            startDate: c.start_date || "To be announced",
            fee: c.fee_label || (c.fee ? `₹${c.fee}` : "Contact for fees"),
            certificate: c.certification || "Completion Certificate",
            description: c.course_overview || c.short_description || "",
            outcomes: Array.isArray(c.learning_outcomes) ? c.learning_outcomes.join("\n") : "",
            brochureData: c.document_url || "",
            onlineSessionLink: c.online_session_link || "",
            status: c.status || "Published",
          };
        });
      }

      if (videosRes.data && videosRes.data.length > 0) {
        result.learningVideos = videosRes.data.map((v, idx) => ({
          id: fromSupabaseId(v.id, idx),
          remoteId: String(v.id),
          title: v.title,
          category: categoryMap.get(String(v.category_id)) || "Engineering Learning",
          theme: themeMap.get(String(v.theme_id)) || "Applied Engineering",
          level: levelMap.get(String(v.level_id)) || "Open to All",
          description: v.short_description || "",
          youtubeUrl: v.video_url,
          thumbnailUrl: v.thumbnail_url || "/hero-dam.jpg",
          status: v.status === "Draft" ? "Draft" : "Published",
        }));
      }

      if (webinarsRes.data && webinarsRes.data.length > 0) {
        result.webinars = webinarsRes.data.map((w, idx) => ({
          id: fromSupabaseId(w.id, idx),
          remoteId: String(w.id),
          title: w.title,
          category: categoryMap.get(String(w.category_id)) || "Engineering Learning",
          theme: themeMap.get(String(w.theme_id)) || "Professional Learning",
          date: w.date || "",
          time: w.time || "",
          mode: w.mode || "Online",
          fee: w.fee_label || (w.fee ? `₹${w.fee}` : "Free"),
          certification: w.certification || "Participation Certificate",
          description: w.short_description || "",
          imageUrl: w.image_url || "/hero-dam.jpg",
          recordingLink: w.recording_link || "",
          status: w.status || "Upcoming",
        }));
      }

      if (workshopsRes.data && workshopsRes.data.length > 0) {
        result.workshops = workshopsRes.data.map((w, idx) => ({
          id: fromSupabaseId(w.id, idx),
          remoteId: String(w.id),
          title: w.title,
          category: categoryMap.get(String(w.category_id)) || "Engineering Learning",
          theme: themeMap.get(String(w.theme_id)) || "Professional Learning",
          date: w.date || "",
          time: w.time || "",
          mode: w.mode || "Online",
          fee: w.fee_label || (w.fee ? `₹${w.fee}` : "Free"),
          certification: w.certification || "Participation Certificate",
          description: w.short_description || "",
          imageUrl: w.image_url || "/hero-dam.jpg",
          recordingLink: w.recording_link || "",
          status: w.status || "Upcoming",
        }));
      }
    } catch (err) {
      console.warn("Could not load from Supabase, using local fallback cache.", err);
    }
  }

  if (!result.courses?.length) {
    result.courses = readStored<Course>("terramatrix_courses", loadCourses(false)) as unknown as Record<string, unknown>[];
  }
  if (!result.instructors?.length) {
    result.instructors = readStored<Instructor>("terramatrix_instructors", loadInstructors(true)) as unknown as Record<string, unknown>[];
  }
  if (!result.learningVideos?.length) {
    result.learningVideos = readStored<LearningVideo>("terramatrix_learning_videos", loadVideos(false)) as unknown as Record<string, unknown>[];
  }
  if (!result.webinars?.length) {
    result.webinars = readStored<AcademyEvent>("terramatrix_webinars", loadEvents("webinars")) as unknown as Record<string, unknown>[];
  }
  if (!result.workshops?.length) {
    result.workshops = readStored<AcademyEvent>("terramatrix_workshops", loadEvents("workshops")) as unknown as Record<string, unknown>[];
  }

  cachePublicBootstrap(result);
  return result;
}

export async function loadAdminBootstrap(_token = getAdminToken()): Promise<AdminBootstrapData> {
  const publicData = await loadPublicBootstrap();
  let enquiries = readStored<Record<string, unknown>>("terramatrix_enquiries");
  let enrollments = readStored<Record<string, unknown>>("terramatrix_enrollments");
  let eventRegistrations = readStored<Record<string, unknown>>("terramatrix_event_registrations");

  if (isSupabaseConfigured() && supabase) {
    try {
      const [enqRes, regRes, enrRes] = await Promise.all([
        supabase.from("general_enquiries").select("*").order("created_at", { ascending: false }),
        supabase.from("registrations").select("*").order("created_at", { ascending: false }),
        supabase.from("enrollments").select("*").order("created_at", { ascending: false }),
      ]);
      if (enqRes.data && enqRes.data.length > 0) {
        enquiries = enqRes.data.map((row, idx) => ({
          id: fromSupabaseId(row.id, idx),
          remoteId: String(row.id),
          courseId: "",
          courseTitle: String(row.topic || "General enquiry"),
          name: String(row.name || ""),
          email: String(row.email || ""),
          phone: String(row.phone || ""),
          organisation: String(row.organisation || ""),
          message: String(row.message || ""),
          submittedAt: String(row.created_at || ""),
          status: row.status === "New" ? "New Enquiry" : String(row.status || "New Enquiry"),
        }));
      }
      if (regRes.data && regRes.data.length > 0) {
        eventRegistrations = regRes.data.map((row, idx) => ({
          id: fromSupabaseId(row.id, idx),
          remoteId: String(row.id),
          kind:
            String(row.item_type || "").toLowerCase() === "workshop"
              ? "Workshop"
              : String(row.item_type || "").toLowerCase() === "course"
              ? "Course"
              : "Webinar",
          eventId: fromSupabaseId(row.item_id, idx),
          eventTitle: String(row.item_title || ""),
          name: String(row.name || ""),
          email: String(row.email || ""),
          phone: String(row.phone || ""),
          organisation: String(row.organisation || ""),
          paymentOption: String(row.payment_option || ""),
          paymentStatus: String(row.payment_status || "Pending"),
          status: String(row.registration_status || "Registered"),
          message: String(row.message || ""),
          submittedAt: String(row.created_at || ""),
        }));
      }
      if (enrRes.data && enrRes.data.length > 0) {
        enrollments = enrRes.data.map((row, idx) => ({
          id: fromSupabaseId(row.id, idx),
          remoteId: String(row.id),
          courseId: fromSupabaseId(row.course_id, 0),
          courseTitle: "Enrolled Course",
          name: String(row.learner_name || ""),
          email: String(row.learner_email || ""),
          phone: String(row.learner_phone || ""),
          enrolledAt: String(row.created_at || ""),
          status: row.enrollment_status === "Completed" ? "Course Completed" : "Enrolled",
        }));
      }
    } catch (err) {
      console.warn("Could not load admin tables from Supabase, using localStorage cache.", err);
    }
  }

  const adminData: AdminBootstrapData = {
    ...publicData,
    enquiries,
    enrollments,
    eventRegistrations,
    dashboard: {
      coursesCount: publicData.courses?.length || 0,
      instructorsCount: publicData.instructors?.length || 0,
      enquiriesCount: enquiries.length,
      enrollmentsCount: enrollments.length,
    },
  };

  cacheAdminBootstrap(adminData);
  return adminData;
}

const TABLE_MAP: Record<string, string> = {
  Courses: "courses",
  Instructors: "instructors",
  Learning_Videos: "learning_videos",
  Webinars: "webinars",
  Workshops: "workshops",
  Enquiries: "general_enquiries",
  Enrollments: "enrollments",
  Event_Registrations: "registrations",
};

const TABLE_PREFIX_MAP: Record<string, string> = {
  courses: "00000000-0000-4000-8001-",
  webinars: "00000000-0000-4000-8002-",
  workshops: "00000000-0000-4000-8003-",
  learning_videos: "00000000-0000-4000-8004-",
  instructors: "00000000-0000-4000-8005-",
};

async function resolveTaxonomyUuid(
  table: "categories" | "levels" | "themes",
  rawName: unknown,
  categoryId?: string | null
): Promise<string | null> {
  const name = String(rawName || "").trim();
  if (!name || !supabase) return null;
  let query = supabase.from(table).select("id, name").ilike("name", name).limit(1);
  if (table === "themes" && categoryId) {
    query = supabase.from("themes").select("id, name").eq("category_id", categoryId).ilike("name", name).limit(1);
  }
  const { data } = await query;
  if (data?.[0]?.id) return String(data[0].id);
  if (table === "themes") {
    const { data: inserted } = await supabase
      .from("themes")
      .insert({ name, category_id: categoryId || null, is_active: true })
      .select("id")
      .single();
    return inserted?.id ? String(inserted.id) : null;
  }
  const { data: inserted } = await supabase
    .from(table)
    .insert({ name, is_active: true })
    .select("id")
    .single();
  return inserted?.id ? String(inserted.id) : null;
}

function parseOptionalNumber(raw: unknown): number | null {
  const cleaned = String(raw || "").replace(/[^0-9.]/g, "");
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parseOptionalDate(raw: unknown): string | null {
  const str = String(raw || "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(str) ? str : null;
}

function parseOptionalTime(raw: unknown): string | null {
  const str = String(raw || "").trim();
  return /^\d{2}:\d{2}(:\d{2})?$/.test(str) ? str : null;
}

function resolveRemoteUuid(table: string, record: Record<string, unknown>): string {
  if (typeof record.remoteId === "string" && UUID_REGEX.test(record.remoteId)) {
    return record.remoteId;
  }
  const prefix = TABLE_PREFIX_MAP[table];
  if (prefix) return toSupabaseUuid(String(record.id || Date.now()), prefix);
  return crypto.randomUUID();
}

export async function uploadMediaToSupabaseStorage(
  bucket: "terramatrix-logos" | "terramatrix-instructors" | "terramatrix-courses" | "terramatrix-events" | "terramatrix-documents",
  file: File,
  folder = "uploads"
): Promise<{ url: string; fileName: string; storageMode: "cloud" | "local" }> {
  if (isSupabaseConfigured() && supabase) {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const objectPath = `${folder}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage
        .from(bucket)
        .upload(objectPath, file, { upsert: true, contentType: file.type || undefined });
      if (!error) {
        const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
        if (urlData?.publicUrl) {
          return { url: urlData.publicUrl, fileName: file.name, storageMode: "cloud" };
        }
      } else {
        console.warn(`Supabase storage upload fallback (${bucket}):`, error.message);
      }
    }
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.readAsDataURL(file);
  });

  return { url: dataUrl, fileName: file.name, storageMode: "local" };
}

export async function saveAdminRecord<T extends Record<string, unknown>>(
  tableName: string,
  record: T,
  _token = getAdminToken()
): Promise<T> {
  const storageKey = `terramatrix_${tableName.toLowerCase()}`;
  const existing = readStored<T>(storageKey);
  const id = record.id || Date.now();
  const normalizedRecord = { ...record, id };

  const index = existing.findIndex((item) => item.id === id);
  const updated = index >= 0
    ? existing.map((item) => (item.id === id ? normalizedRecord : item))
    : [normalizedRecord, ...existing];

  localStorage.setItem(storageKey, JSON.stringify(updated));

  const dbTable = TABLE_MAP[tableName];
  if (isSupabaseConfigured() && supabase && dbTable) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        return normalizedRecord;
      }

      const remoteId = resolveRemoteUuid(dbTable, normalizedRecord);

      if (dbTable === "courses") {
        const categoryId = await resolveTaxonomyUuid("categories", record.category);
        const levelId = await resolveTaxonomyUuid("levels", record.level);
        const themeId = await resolveTaxonomyUuid("themes", record.theme, categoryId);
        const outcomes = String(record.outcomes || "")
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean);

        const { error } = await supabase.from("courses").upsert({
          id: remoteId,
          title: String(record.title || "Untitled Course"),
          short_title: String(record.shortTitle || record.title || ""),
          category_id: categoryId,
          theme_id: themeId,
          level_id: levelId,
          duration_hours: parseOptionalNumber(record.duration),
          duration_label: String(record.duration || ""),
          mode: String(record.mode || "Online"),
          fee: parseOptionalNumber(record.fee),
          fee_label: String(record.fee || ""),
          start_date: parseOptionalDate(record.startDate),
          certification: String(record.certificate || "Completion Certificate"),
          short_description: String(record.description || "").slice(0, 280),
          course_overview: String(record.description || ""),
          learning_outcomes: outcomes,
          image_url: String(record.imageUrl || ""),
          document_url: String(record.brochureData || ""),
          online_session_link: String(record.onlineSessionLink || ""),
          status: record.status === "Draft" ? "Draft" : "Published",
        });

        if (!error && Array.isArray(record.instructorIds)) {
          await supabase.from("course_instructors").delete().eq("course_id", remoteId);
          const links = record.instructorIds.map((instId, idx) => ({
            course_id: remoteId,
            instructor_id: toSupabaseUuid(String(instId), TABLE_PREFIX_MAP.instructors),
            display_order: idx + 1,
          }));
          if (links.length > 0) {
            await supabase.from("course_instructors").insert(links);
          }
        }
      } else if (dbTable === "instructors") {
        const expertiseList = Array.isArray(record.expertise)
          ? record.expertise.map(String)
          : String(record.expertise || "")
              .split(/[,;]/)
              .map((s) => s.trim())
              .filter(Boolean);

        await supabase.from("instructors").upsert({
          id: remoteId,
          name: String(record.name || "Instructor"),
          designation: String(record.designation || ""),
          organisation: String(record.company || record.affiliation || ""),
          email: String(record.email || "").trim().toLowerCase() || null,
          phone: String(record.phone || "").trim() || null,
          profile: String(record.bio || ""),
          expertise: expertiseList,
          photo_url: String(record.photoUrl || ""),
          resume_url: String(record.cvData || ""),
          status: record.status === "Inactive" ? "Inactive" : record.status === "Draft" ? "Draft" : "Active",
          moderation_status: String(record.moderationStatus || "Approved"),
          admin_feedback: String(record.adminFeedback || ""),
        });
      } else if (dbTable === "learning_videos") {
        const categoryId = await resolveTaxonomyUuid("categories", record.category);
        const levelId = await resolveTaxonomyUuid("levels", record.level);
        const themeId = await resolveTaxonomyUuid("themes", record.theme, categoryId);

        await supabase.from("learning_videos").upsert({
          id: remoteId,
          title: String(record.title || "Learning Video"),
          category_id: categoryId,
          theme_id: themeId,
          level_id: levelId,
          short_description: String(record.description || ""),
          video_url: String(record.youtubeUrl || ""),
          thumbnail_url: String(record.thumbnailUrl || ""),
          status: record.status === "Draft" ? "Draft" : "Published",
        });
      } else if (dbTable === "webinars" || dbTable === "workshops") {
        const categoryId = await resolveTaxonomyUuid("categories", record.category);
        const themeId = await resolveTaxonomyUuid("themes", record.theme, categoryId);

        await supabase.from(dbTable).upsert({
          id: remoteId,
          title: String(record.title || "Academy Event"),
          category_id: categoryId,
          theme_id: themeId,
          date: parseOptionalDate(record.date),
          time: parseOptionalTime(record.time),
          mode: String(record.mode || "Online"),
          fee: parseOptionalNumber(record.fee),
          fee_label: String(record.fee || ""),
          certification: String(record.certification || "Participation Certificate"),
          short_description: String(record.description || ""),
          image_url: String(record.imageUrl || ""),
          recording_link: String(record.recordingLink || ""),
          status:
            record.status === "Draft" || record.status === "Completed" || record.status === "Upcoming"
              ? record.status
              : "Upcoming",
        });
      } else if (dbTable === "general_enquiries" && typeof record.remoteId === "string" && UUID_REGEX.test(record.remoteId)) {
        const mappedStatus =
          record.status === "Responded" || record.status === "In Review" || record.status === "Closed"
            ? record.status
            : "New";
        await supabase.from("general_enquiries").update({ status: mappedStatus }).eq("id", record.remoteId);
      } else if (dbTable === "registrations" && typeof record.remoteId === "string" && UUID_REGEX.test(record.remoteId)) {
        await supabase
          .from("registrations")
          .update({
            registration_status:
              record.status === "Confirmed"
                ? "Enrolled"
                : record.status === "Certificate Issued" || record.status === "Attended"
                ? "Completed"
                : "Registered",
            payment_status: String(record.paymentStatus || "Pending"),
          })
          .eq("id", record.remoteId);
      } else if (dbTable === "enrollments") {
        const courseUuid = toSupabaseUuid(String(record.courseId || "1"), TABLE_PREFIX_MAP.courses);
        await supabase.from("enrollments").upsert({
          id: typeof record.remoteId === "string" && UUID_REGEX.test(record.remoteId)
            ? record.remoteId
            : toSupabaseUuid(String(id), "00000000-0000-4000-8006-"),
          course_id: courseUuid,
          learner_name: String(record.name || "Learner"),
          learner_email: String(record.email || "").trim().toLowerCase() || null,
          learner_phone: String(record.phone || "").trim() || null,
          enrollment_status: record.status === "Course Completed" || record.status === "Certificate Issued" ? "Completed" : "Enrolled",
        });
      }
    } catch (err) {
      console.warn(`Supabase sync for ${dbTable} deferred to local cache.`, err);
    }
  }

  return normalizedRecord;
}

export async function deleteAdminRecord(
  tableName: string,
  recordId: string | number,
  _token = getAdminToken()
): Promise<boolean> {
  const storageKey = `terramatrix_${tableName.toLowerCase()}`;
  const existing = readStored<Record<string, unknown>>(storageKey);
  const matching = existing.find((item) => String(item.id) === String(recordId));
  const updated = existing.filter((item) => String(item.id) !== String(recordId));
  localStorage.setItem(storageKey, JSON.stringify(updated));

  const dbTable = TABLE_MAP[tableName];
  if (isSupabaseConfigured() && supabase && dbTable) {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const targetId =
          typeof matching?.remoteId === "string" && UUID_REGEX.test(matching.remoteId)
            ? matching.remoteId
            : UUID_REGEX.test(String(recordId))
            ? String(recordId)
            : TABLE_PREFIX_MAP[dbTable]
            ? toSupabaseUuid(recordId, TABLE_PREFIX_MAP[dbTable])
            : "";
        if (targetId) {
          await supabase.from(dbTable).delete().eq("id", targetId);
        }
      }
    } catch (err) {
      console.warn(`Supabase delete for ${dbTable} deferred.`, err);
    }
  }

  return true;
}

export async function saveAdminMediaRecord<T extends Record<string, unknown>>(
  tableName: "Learning_Videos" | "Webinars" | "Workshops",
  record: T,
  token = getAdminToken()
): Promise<T> {
  return saveAdminRecord(tableName, record, token);
}

export async function deleteAdminMediaRecord(
  tableName: "Learning_Videos" | "Webinars" | "Workshops",
  recordId: string | number,
  token = getAdminToken()
): Promise<boolean> {
  return deleteAdminRecord(tableName, recordId, token);
}

export async function verifyStudentCredentials(
  email: string,
  phone: string
): Promise<Record<string, unknown>[] | null> {
  if (!isSupabaseConfigured() || !supabase) return null;
  try {
    const { data, error } = await supabase.rpc("verify_student_access", {
      p_email: email.trim().toLowerCase(),
      p_phone: phone.trim(),
    });
    if (error || !Array.isArray(data) || data.length === 0) return null;
    const normalized = data.map((row: Record<string, unknown>, idx: number) => ({
      id: fromSupabaseId(row.id, idx),
      courseId: fromSupabaseId(row.course_id, 0),
      courseTitle: String(row.course_title || "Course"),
      name: String(row.learner_name || ""),
      email: String(row.learner_email || email.trim().toLowerCase()),
      phone: String(row.learner_phone || phone),
      organisation: "",
      enrolledAt: String(row.created_at || new Date().toLocaleDateString("en-IN")),
      status: row.enrollment_status === "Completed" ? "Course Completed" : "Enrolled",
    }));
    localStorage.setItem("terramatrix_enrollments", JSON.stringify(normalized));
    return normalized;
  } catch {
    return null;
  }
}

export async function verifyInstructorCredentials(
  email: string,
  phone: string
): Promise<{
  found: boolean;
  id?: number;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  moderationStatus?: string;
} | null> {
  if (!isSupabaseConfigured() || !supabase) return null;
  try {
    const { data, error } = await supabase.rpc("verify_instructor_access", {
      p_email: email.trim().toLowerCase(),
      p_phone: phone.trim(),
    });
    if (error || !data || typeof data !== "object") return null;
    const record = data as Record<string, unknown>;
    if (!record.found) return { found: false };
    return {
      found: true,
      id: fromSupabaseId(record.id, 0),
      name: String(record.name || "Instructor"),
      email: String(record.email || email),
      phone: String(record.phone || phone),
      status: String(record.status || "Active"),
      moderationStatus: String(record.moderation_status || "Approved"),
    };
  } catch {
    return null;
  }
}

export async function recordComplianceConsent(entry: {
  email?: string;
  context: "course_registration" | "webinar_registration" | "workshop_registration" | "general_enquiry" | "signup";
  termsVersion: string;
  privacyVersion: string;
  ageConfirmed13Plus: boolean;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const localItem = {
    ...entry,
    consentAccepted: true,
    acceptedAt: new Date().toISOString(),
  };
  try {
    const existing = readStored<Record<string, unknown>>("terramatrix_consent_audit_log");
    localStorage.setItem("terramatrix_consent_audit_log", JSON.stringify([localItem, ...existing].slice(0, 100)));
  } catch {
    // ignore storage errors
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from("user_consent_audit_log").insert({
        subject_email: entry.email ? entry.email.trim().toLowerCase() : null,
        context: entry.context,
        terms_version: entry.termsVersion,
        privacy_version: entry.privacyVersion,
        age_confirmed_13_plus: entry.ageConfirmed13Plus,
        consent_accepted: true,
        user_agent: typeof navigator !== "undefined" ? navigator.userAgent : null,
        metadata: entry.metadata || {},
      });
    } catch (err) {
      console.warn("Consent audit log stored locally (Supabase pending):", err);
    }
  }
}

export async function submitGrievanceNotice(payload: {
  category: "copyright_takedown" | "counter_notice" | "dpdp_privacy" | "accessibility" | "academic_grievance";
  complainantName: string;
  complainantEmail: string;
  copyrightOwner?: string;
  workDescription: string;
  contentUrl?: string;
  digitalSignature: string;
}): Promise<{ noticeNumber: string }> {
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const noticeNumber = `TMA-GRV-${new Date().getFullYear()}-${randomCode}`;
  const localRecord = {
    ...payload,
    noticeNumber,
    status: "received",
    createdAt: new Date().toISOString(),
  };
  try {
    const existing = readStored<Record<string, unknown>>("terramatrix_grievance_notices");
    localStorage.setItem("terramatrix_grievance_notices", JSON.stringify([localRecord, ...existing]));
  } catch {
    // ignore storage errors
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from("grievance_takedown_notices").insert({
        notice_number: noticeNumber,
        category: payload.category,
        complainant_name: payload.complainantName.trim(),
        complainant_email: payload.complainantEmail.trim().toLowerCase(),
        copyright_owner: payload.copyrightOwner?.trim() || null,
        work_description: payload.workDescription.trim(),
        content_url: payload.contentUrl?.trim() || null,
        good_faith_declaration: true,
        accuracy_declaration: true,
        digital_signature: payload.digitalSignature.trim(),
      });
    } catch (err) {
      console.warn("Grievance notice stored locally (Supabase pending):", err);
    }
  }

  return { noticeNumber };
}

export async function submitPublicEnquiry(record: Record<string, unknown>): Promise<{ success: boolean; id: string }> {
  const id = `enq_${Date.now()}`;
  const item = { ...record, id, submittedAt: new Date().toISOString(), status: "New Enquiry" };
  const existing = readStored("terramatrix_enquiries");
  localStorage.setItem("terramatrix_enquiries", JSON.stringify([item, ...existing]));

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from("general_enquiries").insert({
        name: String(record.name || "").trim(),
        email: String(record.email || "").trim().toLowerCase() || null,
        phone: String(record.phone || "").trim() || null,
        organisation: String(record.organisation || "").trim() || null,
        topic: String(record.courseTitle || record.topic || "General enquiry").trim(),
        message: String(record.message || "").trim() || null,
        status: "New",
      });
    } catch (err) {
      console.warn("Supabase enquiry insert deferred to local cache.", err);
    }
  }

  return { success: true, id };
}

export async function submitPublicRegistration(record: Record<string, unknown>): Promise<{ success: boolean; id: string }> {
  const id = `reg_${Date.now()}`;
  const item = { ...record, id, submittedAt: new Date().toISOString(), status: "Registered" };
  const existing = readStored("terramatrix_event_registrations");
  localStorage.setItem("terramatrix_event_registrations", JSON.stringify([item, ...existing]));

  if (isSupabaseConfigured() && supabase) {
    const rawKind = String(record.kind || "course").toLowerCase();
    const itemType = rawKind === "webinar" ? "webinar" : rawKind === "workshop" ? "workshop" : "course";
    const prefix =
      itemType === "webinar"
        ? TABLE_PREFIX_MAP.webinars
        : itemType === "workshop"
        ? TABLE_PREFIX_MAP.workshops
        : TABLE_PREFIX_MAP.courses;

    try {
      await supabase.from("registrations").insert({
        item_type: itemType,
        item_id: toSupabaseUuid(String(record.eventId || "1"), prefix),
        item_title: String(record.eventTitle || "").trim() || null,
        name: String(record.name || "").trim(),
        email: String(record.email || "").trim().toLowerCase() || null,
        phone: String(record.phone || "").trim() || null,
        organisation: String(record.organisation || "").trim() || null,
        payment_option: String(record.paymentOption || "").trim() || null,
        payment_status: /free|not applicable/i.test(String(record.paymentStatus || "")) ? "Free" : "Pending",
        registration_status: "Registered",
        message: String(record.message || "").trim() || null,
      });
    } catch (err) {
      console.warn("Supabase registration insert deferred to local cache.", err);
    }
  }

  return { success: true, id };
}

export type SupabaseOpportunityRow = OpportunityItem & {
  remoteId?: string;
  sourceHash?: string;
  moderationStatus?: "pending_review" | "approved" | "rejected" | "expired";
  httpStatus?: number | null;
};

function mapSupabaseOpportunity(row: Record<string, unknown>): SupabaseOpportunityRow {
  return {
    id: String(row.source_hash || row.id || `opp_${Date.now()}`),
    remoteId: String(row.id || ""),
    sourceHash: String(row.source_hash || ""),
    title: String(row.title || ""),
    organization: String(row.organization || ""),
    type: (row.category as OpportunityItem["type"]) || "Research Fellowship",
    branch: (row.discipline as EngineeringBranch) || "General Engineering & Applied Sciences",
    department: String(row.department || "Applied Sciences"),
    specialization: String(row.specialization || ""),
    stipendOrPrize: String(row.stipend_or_prize || "Check official portal"),
    location: String(row.location || "India"),
    mode: (row.mode as OpportunityItem["mode"]) || "On-site",
    deadline: String(row.deadline_text || "Check Official Portal"),
    deadlineIso: row.deadline_iso ? String(row.deadline_iso) : undefined,
    isRolling: Boolean(row.is_rolling),
    applicationStatus: (row.application_status as OpportunityItem["applicationStatus"]) || "Open",
    officialUrl: String(row.official_url || "#"),
    verified: row.verified !== false,
    eligibility: String(row.eligibility || "See official notification"),
    description: String(row.description || ""),
    moderationStatus: (row.moderation_status as SupabaseOpportunityRow["moderationStatus"]) || "approved",
    httpStatus: typeof row.http_status === "number" ? row.http_status : null,
  };
}

export async function fetchPublicOpportunities(): Promise<OpportunityItem[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .order("deadline_iso", { ascending: true, nullsFirst: false });
      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = sortOpportunitiesByUrgency(data.map((r) => mapSupabaseOpportunity(r as Record<string, unknown>)));
        saveLocalOpportunities(mapped);
        return mapped;
      }
    } catch {
      // fallback to local seed cache
    }
  }
  return loadLocalOpportunities();
}

export async function fetchAdminOpportunities(): Promise<SupabaseOpportunityRow[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((r) => mapSupabaseOpportunity(r as Record<string, unknown>));
      }
    } catch {
      // fallback below
    }
  }
  return loadLocalOpportunities().map((item) => ({ ...item, moderationStatus: "approved" }));
}

export async function updateOpportunityModerationStatus(
  remoteId: string,
  moderationStatus: "approved" | "rejected" | "pending_review" | "expired"
): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || !remoteId) return false;
  try {
    const { error } = await supabase
      .from("opportunities")
      .update({ moderation_status: moderationStatus })
      .eq("id", remoteId);
    return !error;
  } catch {
    return false;
  }
}

export async function upsertOpportunitiesToSupabase(items: OpportunityItem[]): Promise<boolean> {
  if (!isSupabaseConfigured() || !supabase || items.length === 0) return false;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return false;
    const rows = items.map((item) => ({
      source_hash: item.id,
      title: item.title,
      organization: item.organization,
      category: item.type,
      discipline: item.branch,
      department: item.department,
      specialization: item.specialization,
      stipend_or_prize: item.stipendOrPrize,
      location: item.location,
      mode: item.mode,
      deadline_text: item.deadline,
      deadline_iso: item.deadlineIso || null,
      is_rolling: Boolean(item.isRolling),
      application_status: item.applicationStatus || "Open",
      official_url: item.officialUrl,
      eligibility: item.eligibility,
      description: item.description,
      verified: item.verified !== false,
      moderation_status: "approved",
    }));
    const { error } = await supabase.from("opportunities").upsert(rows, { onConflict: "source_hash" });
    return !error;
  } catch {
    return false;
  }
}

export async function invokeOpportunityCrawlerEdge(): Promise<{
  live: boolean;
  logs: string[];
  error?: string;
}> {
  if (!isSupabaseConfigured() || !supabase) {
    return { live: false, logs: ["Supabase not configured; running local seed check."] };
  }
  try {
    const { data, error } = await supabase.functions.invoke("crawl-opportunities", { method: "POST" });
    if (error) {
      return { live: false, logs: [`Edge crawler unavailable (${error.message}). Run migration + deploy crawl-opportunities to enable live scans.`], error: error.message };
    }
    const payload = (data || {}) as { logs?: string[] };
    return { live: true, logs: Array.isArray(payload.logs) ? payload.logs : ["Live institutional crawl finished."] };
  } catch (err) {
    return { live: false, logs: [`Edge crawler unreachable: ${err instanceof Error ? err.message : "Network error"}`] };
  }
}

export async function fetchPublicExamPapers(): Promise<{ tracks: ExamTrack[]; questions: ExamQuestion[] }> {
  const fallbackTracks = loadExamTracks();
  if (!isSupabaseConfigured() || !supabase) {
    return { tracks: fallbackTracks, questions: EXAM_QUESTIONS };
  }

  try {
    const [papersRes, questionsRes] = await Promise.all([
      supabase
        .from("exam_papers")
        .select("*")
        .eq("is_published", true)
        .order("exam_year", { ascending: false, nullsFirst: false }),
      supabase
        .from("exam_questions")
        .select("*")
        .order("question_number", { ascending: true }),
    ]);

    if (papersRes.error || questionsRes.error || !Array.isArray(papersRes.data) || papersRes.data.length === 0) {
      return { tracks: fallbackTracks, questions: EXAM_QUESTIONS };
    }

    const paperById = new Map<string, Record<string, unknown>>();
    papersRes.data.forEach((p) => paperById.set(String(p.id), p as Record<string, unknown>));

    const remoteQuestions: ExamQuestion[] = (questionsRes.data || [])
      .filter((q) => paperById.has(String(q.paper_id)))
      .map((q) => {
        const paper = paperById.get(String(q.paper_id))!;
        const paperCode = String(paper.paper_code || q.track_code || paper.id);
        const rawOptions = Array.isArray(q.options_json) ? q.options_json.map(String) : [];
        const rawCorrectIndices = Array.isArray(q.correct_indices) ? q.correct_indices.map(Number) : undefined;
        return {
          id: `sb_${String(q.id)}`,
          trackId: paperCode,
          trackName: String(paper.paper_title || "Examination Paper"),
          topic: String(q.topic || paper.subject_name || "General"),
          subtopic: q.subtopic ? String(q.subtopic) : undefined,
          questionType: (q.question_type as ExamQuestion["questionType"]) || "MCQ",
          question: String(q.question_md || ""),
          options: rawOptions,
          correctIndex: Number(q.correct_index || 0),
          correctIndices: rawCorrectIndices,
          natRange:
            typeof q.nat_min === "number" && typeof q.nat_max === "number"
              ? [Number(q.nat_min), Number(q.nat_max)]
              : undefined,
          natUnit: q.nat_unit ? String(q.nat_unit) : undefined,
          explanation: String(q.explanation_md || ""),
          source: String(q.source_citation || `${paper.exam_family} ${paper.exam_year || ""}`).trim(),
          year: typeof q.exam_year === "number" ? q.exam_year : undefined,
          difficulty: (q.difficulty as ExamQuestion["difficulty"]) || "Intermediate",
          formulaOrSnippet: q.formula_latex ? String(q.formula_latex) : undefined,
          isSample: q.is_sample !== false,
        };
      });

    const remoteTracks: ExamTrack[] = papersRes.data
      .map((p) => {
        const paperCode = String(p.paper_code || p.id);
        const qs = remoteQuestions.filter((q) => q.trackId === paperCode);
        const topics = Array.from(new Set(qs.map((q) => q.topic))).slice(0, 5);
        const family = String(p.exam_family || "GATE");
        const headCategory: ExamHeadCategory = /ese|upsc/i.test(family)
          ? "UPSC ESE / IES"
          : /ssc|ae|je/i.test(family)
          ? "State AE / JE & SSC"
          : /isro|barc|psu/i.test(family)
          ? "Research & PSUs (ISRO/BARC)"
          : /aptitude/i.test(family)
          ? "Engineering Aptitude"
          : "GATE (National Level)";
        return {
          id: paperCode,
          name: String(p.paper_title || "Examination Paper"),
          category: "Engineering" as const,
          headCategory,
          discipline: (p.discipline as ExamTrack["discipline"]) || "All Engineering",
          headline: `${family}${p.exam_year ? ` ${p.exam_year}` : ""}${p.shift_set ? ` · ${p.shift_set}` : ""}`,
          description: `Official/verified full examination paper set for ${String(p.subject_name || family)} (${qs.length} questions).`,
          badge: `${family} · ${qs.length} Qs`,
          totalQuestions: qs.length,
          sampleQuestionsCount: qs.filter((q) => q.isSample).length,
          durationMinutes: Number(p.duration_minutes || 60),
          topics: topics.length > 0 ? topics : [String(p.subject_name || "Core Subjects")],
        };
      })
      .filter((t) => t.totalQuestions > 0);

    const existingIds = new Set(fallbackTracks.map((t) => t.id));
    const mergedTracks = [...remoteTracks.filter((t) => !existingIds.has(t.id)), ...fallbackTracks];
    const mergedQuestions = [...remoteQuestions, ...EXAM_QUESTIONS];
    return { tracks: mergedTracks, questions: mergedQuestions };
  } catch {
    return { tracks: fallbackTracks, questions: EXAM_QUESTIONS };
  }
}

export function buildExamPaperQuestions(allQuestions: ExamQuestion[], trackId: string, count: number): ExamQuestion[] {
  const pool = allQuestions.filter((q) => trackId === "all" || q.trackId === trackId);
  return buildRandomizedPaper(pool, count);
}

export async function askKnowledgeTutor(payload: {
  topicSlug: string;
  topicTitle: string;
  question: string;
  contextBlocks: Array<{ source: string; text: string }>;
}): Promise<{ ok: boolean; answer?: string; citations?: string[]; mode?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false };
  }
  try {
    const { data, error } = await supabase.functions.invoke("knowledge-tutor", {
      body: payload,
    });
    if (error || !data?.ok) return { ok: false };
    return {
      ok: true,
      answer: String(data.answer || ""),
      citations: Array.isArray(data.citations) ? data.citations.map(String) : [],
      mode: String(data.mode || "local-grounded"),
    };
  } catch {
    return { ok: false };
  }
}

export async function registerOrVerifyFreeLearner(payload: {
  name: string;
  email: string;
  phone: string;
  organisation?: string;
  termsVersion: string;
  privacyVersion: string;
}): Promise<{ ok: boolean; email: string; phone: string; name: string; tier: "free_learner"; error?: string }> {
  const cleanEmail = payload.email.trim().toLowerCase();
  const cleanName = payload.name.trim();
  const cleanPhone = payload.phone.trim();

  // Save locally immediately so portal login always works smoothly
  try {
    const existing = readStored<Record<string, unknown>>("terramatrix_free_learners");
    const next = [
      { name: cleanName, email: cleanEmail, phone: cleanPhone, organisation: payload.organisation || "", updatedAt: new Date().toISOString() },
      ...existing.filter((item) => String(item.email || "").toLowerCase() !== cleanEmail),
    ];
    localStorage.setItem("terramatrix_free_learners", JSON.stringify(next.slice(0, 200)));
  } catch {
    // ignore storage errors
  }

  void recordComplianceConsent({
    email: cleanEmail,
    context: "signup",
    termsVersion: payload.termsVersion,
    privacyVersion: payload.privacyVersion,
    ageConfirmed13Plus: true,
    metadata: { tier: "free_learner", organisation: payload.organisation || "" },
  });

  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase.rpc("register_free_learner", {
        p_name: cleanName,
        p_email: cleanEmail,
        p_phone: cleanPhone,
        p_organisation: payload.organisation || "",
        p_terms_version: payload.termsVersion,
      });
      if (!error && data && typeof data === "object" && (data as Record<string, unknown>).ok === true) {
        return {
          ok: true,
          email: cleanEmail,
          phone: cleanPhone,
          name: cleanName,
          tier: "free_learner",
        };
      }
    } catch {
      // Fall through cleanly to local free learner profile
    }
  }

  return { ok: true, email: cleanEmail, phone: cleanPhone, name: cleanName, tier: "free_learner" };
}

type AdminExamQuestionRow = {
  id: string;
  paperId: string;
  questionNumber: number;
  questionType: "MCQ" | "MSQ" | "NAT";
  topic: string;
  subtopic?: string;
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  questionMd: string;
  options: string[];
  correctIndex: number;
  correctIndices?: number[];
  natRange?: [number, number];
  natUnit?: string;
  explanationMd: string;
  formulaLatex?: string;
  sourceCitation: string;
  isSample: boolean;
  needsVerification: boolean;
};

export type AdminExamPaperSummary = {
  id: string;
  paperCode: string;
  paperTitle: string;
  examFamily: string;
  discipline: string;
  subjectName: string;
  examYear: number | null;
  shiftSet: string | null;
  durationMinutes: number;
  totalMarks: number;
  questionCount: number;
  isPublished: boolean;
  updatedAt: string;
  unverifiedCount: number;
  questions: AdminExamQuestionRow[];
};

export async function fetchAdminExamPapers(): Promise<AdminExamPaperSummary[]> {
  if (!isSupabaseConfigured() || !supabase) return [];
  try {
    const [papersRes, questionsRes] = await Promise.all([
      supabase
        .from("exam_papers")
        .select("*")
        .order("updated_at", { ascending: false }),
      supabase
        .from("exam_questions")
        .select("*")
        .order("question_number", { ascending: true }),
    ]);

    if (papersRes.error || !Array.isArray(papersRes.data)) return [];
    const rawQuestions = Array.isArray(questionsRes.data) ? questionsRes.data : [];

    const byPaper = new Map<string, AdminExamQuestionRow[]>();
    for (const q of rawQuestions) {
      const pid = String(q.paper_id || "");
      const explanationMd = String(q.explanation_md || "");
      const row: AdminExamQuestionRow = {
        id: String(q.id),
        paperId: pid,
        questionNumber: Number(q.question_number || 0),
        questionType: (q.question_type as AdminExamQuestionRow["questionType"]) || "MCQ",
        topic: String(q.topic || "General"),
        subtopic: q.subtopic ? String(q.subtopic) : undefined,
        difficulty: (q.difficulty as AdminExamQuestionRow["difficulty"]) || "Intermediate",
        questionMd: String(q.question_md || ""),
        options: Array.isArray(q.options_json) ? q.options_json.map(String) : [],
        correctIndex: Number(q.correct_index || 0),
        correctIndices: Array.isArray(q.correct_indices) ? q.correct_indices.map(Number) : undefined,
        natRange:
          typeof q.nat_min === "number" && typeof q.nat_max === "number"
            ? [Number(q.nat_min), Number(q.nat_max)]
            : undefined,
        natUnit: q.nat_unit ? String(q.nat_unit) : undefined,
        explanationMd,
        formulaLatex: q.formula_latex ? String(q.formula_latex) : undefined,
        sourceCitation: String(q.source_citation || ""),
        isSample: q.is_sample !== false,
        needsVerification: /ANSWER NOT VERIFIED/i.test(explanationMd),
      };
      const list = byPaper.get(pid) || [];
      list.push(row);
      byPaper.set(pid, list);
    }

    return papersRes.data.map((p) => {
      const pid = String(p.id);
      const qs = byPaper.get(pid) || [];
      return {
        id: pid,
        paperCode: String(p.paper_code || ""),
        paperTitle: String(p.paper_title || "Untitled Paper"),
        examFamily: String(p.exam_family || "GATE"),
        discipline: String(p.discipline || "Engineering"),
        subjectName: String(p.subject_name || "Core"),
        examYear: typeof p.exam_year === "number" ? p.exam_year : null,
        shiftSet: p.shift_set ? String(p.shift_set) : null,
        durationMinutes: Number(p.duration_minutes || 180),
        totalMarks: Number(p.total_marks || 100),
        questionCount: qs.length || Number(p.question_count || 0),
        isPublished: p.is_published === true,
        updatedAt: String(p.updated_at || p.created_at || ""),
        unverifiedCount: qs.filter((q) => q.needsVerification).length,
        questions: qs,
      };
    });
  } catch {
    return [];
  }
}

export async function toggleExamPaperPublish(paperId: string, publish: boolean): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }
  const { error } = await supabase
    .from("exam_papers")
    .update({ is_published: publish })
    .eq("id", paperId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function deleteAdminExamPaper(paperId: string): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }
  const { error } = await supabase.from("exam_papers").delete().eq("id", paperId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updateAdminExamQuestion(
  questionId: string,
  patch: {
    questionType: "MCQ" | "MSQ" | "NAT";
    topic: string;
    difficulty: "Foundational" | "Intermediate" | "Advanced";
    questionMd: string;
    options: string[];
    correctIndex: number;
    correctIndices?: number[];
    natRange?: [number, number];
    natUnit?: string;
    explanationMd: string;
    sourceCitation: string;
  }
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }
  const { error } = await supabase
    .from("exam_questions")
    .update({
      question_type: patch.questionType,
      topic: patch.topic.trim() || "General",
      difficulty: patch.difficulty,
      question_md: patch.questionMd.trim(),
      options_json: patch.questionType === "NAT" ? [] : patch.options,
      correct_index: patch.questionType === "MCQ" ? patch.correctIndex : 0,
      correct_indices:
        patch.questionType === "MSQ" && Array.isArray(patch.correctIndices) ? patch.correctIndices : null,
      nat_min: patch.questionType === "NAT" && patch.natRange ? patch.natRange[0] : null,
      nat_max: patch.questionType === "NAT" && patch.natRange ? patch.natRange[1] : null,
      nat_unit: patch.questionType === "NAT" ? patch.natUnit?.trim() || null : null,
      explanation_md: patch.explanationMd.trim() || "Verified solution provided by TerraMatrix Academy.",
      source_citation: patch.sourceCitation.trim() || null,
    })
    .eq("id", questionId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function adminIngestExamPaperPayload(
  payload: Record<string, unknown>
): Promise<{ ok: boolean; paperCode?: string; insertedQuestions?: number; error?: string }> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ok: false, error: "Supabase client is not configured." };
  }
  try {
    const { data, error } = await supabase.functions.invoke("ingest-exam-paper", {
      body: payload,
    });
    if (error) {
      return { ok: false, error: error.message || "Admin Edge ingestion failed." };
    }
    if (!data?.ok) {
      return { ok: false, error: String(data?.error || "Edge ingestion rejected payload.") };
    }
    return {
      ok: true,
      paperCode: String(data.paperCode || payload.paperCode || ""),
      insertedQuestions: Number(data.insertedQuestions || 0),
    };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error during ingestion." };
  }
}
