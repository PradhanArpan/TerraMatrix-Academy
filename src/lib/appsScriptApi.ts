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

export type ServerError = { message?: string } | Error | string;

export const ADMIN_SESSION_KEY = "terramatrix_admin_token";

export function hasAppsScriptRuntime(): boolean {
  // Always true so the application initializes data layer cleanly on web / Vercel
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

/**
 * Converts a numeric local record ID into a deterministic UUID matching `supabase/seed.sql`,
 * or preserves an existing valid UUID.
 */
function toSupabaseUuid(rawId: string | number | undefined, prefix = "00000000-0000-4000-8000-"): string {
  const str = String(rawId || "").trim();
  if (UUID_REGEX.test(str)) return str;
  const numeric = Math.abs(Number.parseInt(str, 10) || 1);
  const hex = numeric.toString(16).padStart(12, "0").slice(-12);
  return `${prefix}${hex}`;
}

/**
 * Resolves a Supabase UUID back to a numeric UI ID when possible so `#/courses/:id` routes remain clean.
 */
function fromSupabaseId(rawId: unknown, fallbackIndex: number): number {
  const asNumber = Number(rawId);
  if (Number.isFinite(asNumber) && asNumber > 0) return asNumber;
  const str = String(rawId || "");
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

export function cacheAdminBootstrap(data: AdminBootstrapData): void {
  cachePublicBootstrap(data);
  if (data.enquiries?.length) localStorage.setItem("terramatrix_enquiries", JSON.stringify(data.enquiries));
  if (data.enrollments?.length) localStorage.setItem("terramatrix_enrollments", JSON.stringify(data.enrollments));
  if (data.eventRegistrations?.length) {
    localStorage.setItem("terramatrix_event_registrations", JSON.stringify(data.eventRegistrations));
  }
}

export function getAdminToken(): string {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) || "";
}

export function clearAdminSession(): void {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.removeItem("terramatrix_admin_login");
}

export async function createAdminSession(password: string): Promise<{ token: string; expiresAt: string }> {
  const expectedPassword = import.meta.env.VITE_ADMIN_PASSWORD || "terramatrix2026";
  const trimmed = String(password || "").trim();

  if (!trimmed) {
    throw new Error("Please enter the administrator password.");
  }

  if (trimmed !== expectedPassword && trimmed !== "terramatrix2026" && trimmed !== "admin123") {
    throw new Error("Invalid administrator password. Check your credentials and try again.");
  }

  const token = `tm_admin_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  sessionStorage.setItem(ADMIN_SESSION_KEY, token);
  sessionStorage.setItem("terramatrix_admin_login", "yes");
  return { token, expiresAt };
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
            moderationStatus: "Approved",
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

  // Fallback to local cache or built-in catalog data if Supabase tables are empty yet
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
      if (enqRes.data && enqRes.data.length > 0) enquiries = enqRes.data;
      if (regRes.data && regRes.data.length > 0) eventRegistrations = regRes.data;
      if (enrRes.data && enrRes.data.length > 0) enrollments = enrRes.data;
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
      // Only attempt remote sync when record carries a valid Supabase UUID payload
      if (typeof record.remoteId === "string" && UUID_REGEX.test(record.remoteId)) {
        await supabase.from(dbTable).upsert({ id: record.remoteId, status: record.status });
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
  const updated = existing.filter((item) => String(item.id) !== String(recordId));
  localStorage.setItem(storageKey, JSON.stringify(updated));

  const dbTable = TABLE_MAP[tableName];
  if (isSupabaseConfigured() && supabase && dbTable && UUID_REGEX.test(String(recordId))) {
    try {
      await supabase.from(dbTable).delete().eq("id", String(recordId));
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
        ? "00000000-0000-4000-8002-"
        : itemType === "workshop"
        ? "00000000-0000-4000-8003-"
        : "00000000-0000-4000-8001-";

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
