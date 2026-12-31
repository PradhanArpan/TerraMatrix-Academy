// Supabase Edge Function: Automated Institutional Opportunities & Exam Portal Verifier
// Deploy: npx supabase functions deploy crawl-opportunities --remote=dhmbdtogiftzijdhxsnl --no-verify-jwt --yes
// Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, optional CRON_SECRET

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

type WatchFeed = {
  sourceHash: string;
  title: string;
  organization: string;
  category:
    | "Research Fellowship"
    | "Industrial Internship"
    | "Hackathon & Competition"
    | "University / College Event"
    | "Scholarship";
  discipline: string;
  officialUrl: string;
  sourceFeed: string;
  defaultDeadlineText?: string;
  defaultDeadlineIso?: string;
  isRolling?: boolean;
  defaultStatus?: "Open" | "Upcoming / Tentative" | "Closed";
};

const OFFICIAL_WATCHLIST: WatchFeed[] = [
  {
    sourceHash: "opp_iitm_shaastra",
    title: "IIT Madras Shaastra 2027 – Technical Festival & Competitions",
    organization: "Indian Institute of Technology Madras",
    category: "University / College Event",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://shaastra.org/",
    sourceFeed: "IIT Madras Shaastra Official Portal",
    defaultDeadlineText: "02 – 06 January 2027",
    defaultDeadlineIso: "2027-01-06",
    defaultStatus: "Open",
  },
  {
    sourceHash: "opp_iitr_cognizance",
    title: "IIT Roorkee Cognizance 2027 – Annual Technical Symposium",
    organization: "Indian Institute of Technology Roorkee",
    category: "University / College Event",
    discipline: "Civil & Infrastructure",
    officialUrl: "https://www.cognizance.org.in/",
    sourceFeed: "IIT Roorkee Cognizance Official Portal",
    defaultDeadlineText: "12 – 14 March 2027",
    defaultDeadlineIso: "2027-03-14",
    defaultStatus: "Open",
  },
  {
    sourceHash: "seed_lt_bis_official",
    title: "L&T Build India Scholarship (BIS) & Project Internship",
    organization: "Larsen & Toubro Construction",
    category: "Scholarship",
    discipline: "Civil & Infrastructure",
    officialUrl: "https://www.lntecc.com/scholarship-for-engineering-students/",
    sourceFeed: "Official L&T Scholarship Portal",
    defaultDeadlineText: "Check Official Portal for 2027 Intake",
    defaultStatus: "Upcoming / Tentative",
  },
  {
    sourceHash: "seed_iitk_surge_official",
    title: "IIT Kanpur SURGE Summer Research Fellowship",
    organization: "Indian Institute of Technology Kanpur",
    category: "Research Fellowship",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://iitk.ac.in/ooa/surge/",
    sourceFeed: "IIT Kanpur SURGE Official Portal",
    defaultDeadlineText: "Expected Feb 2027 · Programme: 2nd wk May – 2nd wk Jul",
    defaultStatus: "Upcoming / Tentative",
  },
  {
    sourceHash: "seed_csir_crri_summer",
    title: "CSIR-CRRI National Student Internship & Dissertation Training",
    organization: "Central Road Research Institute (CSIR-CRRI)",
    category: "Research Fellowship",
    discipline: "Civil & Infrastructure",
    officialUrl: "https://www.crridom.gov.in/",
    sourceFeed: "CSIR-CRRI Official Portal",
    defaultDeadlineText: "Rolling Monthly Scrutiny (Apply Anytime)",
    isRolling: true,
    defaultStatus: "Open",
  },
  {
    sourceHash: "seed_aicte_sih_infra",
    title: "Smart India Hackathon (SIH) – National Innovation Challenge",
    organization: "Ministry of Education & AICTE",
    category: "Hackathon & Competition",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://www.sih.gov.in",
    sourceFeed: "AICTE / MoE SIH Portal",
    defaultDeadlineText: "SIH 2026 Closed · 2027 Expected Aug–Sep 2027",
    defaultStatus: "Upcoming / Tentative",
  },
  {
    sourceHash: "live_iasc_summer_fellowship",
    title: "IASc–INSA–NASI Summer Research Fellowship Programme",
    organization: "Indian Academy of Sciences / INSA / NASI",
    category: "Research Fellowship",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://www.ias.ac.in/",
    sourceFeed: "IASc National Science Academies",
    defaultDeadlineText: "2027 Cycle Closed (30 Nov 2026) · Results Mar–Apr 2027",
    defaultStatus: "Closed",
  },
  {
    sourceHash: "live_isro_careers_icrb",
    title: "ISRO Centralised Recruitment & Research Opportunities",
    organization: "Indian Space Research Organisation (ISRO)",
    category: "Research Fellowship",
    discipline: "Mechanical & Aerospace",
    officialUrl: "https://www.isro.gov.in/Careers.html",
    sourceFeed: "ISRO Careers Official Portal",
    defaultDeadlineText: "Rolling / Active Advertisement Notices",
    isRolling: true,
    defaultStatus: "Open",
  },
  {
    sourceHash: "live_iitm_sfp",
    title: "IIT Madras Summer Fellowship Programme (SFP)",
    organization: "Indian Institute of Technology Madras",
    category: "Research Fellowship",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://ssp.iitm.ac.in/",
    sourceFeed: "IIT Madras SFP Portal",
    defaultDeadlineText: "2027 Call Expected Feb–Mar 2027",
    defaultStatus: "Upcoming / Tentative",
  },
  {
    sourceHash: "live_iitr_spark",
    title: "IIT Roorkee SPARK Summer Research Internship",
    organization: "Indian Institute of Technology Roorkee",
    category: "Research Fellowship",
    discipline: "Civil & Infrastructure",
    officialUrl: "https://spark.iitr.ac.in/",
    sourceFeed: "IIT Roorkee SPARK Portal",
    defaultDeadlineText: "2027 Call Expected Jan–Feb 2027",
    defaultStatus: "Upcoming / Tentative",
  },
  {
    sourceHash: "live_aicte_national_intern",
    title: "AICTE National Internship & Urban Learning Portal (TULIP)",
    organization: "All India Council for Technical Education (AICTE)",
    category: "Industrial Internship",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://internship.aicte-india.org/",
    sourceFeed: "AICTE National Internship Portal",
    defaultDeadlineText: "Rolling Cohort Listings (Check Portal)",
    isRolling: true,
    defaultStatus: "Open",
  },
];

const EXAM_PORTAL_WATCHLIST = [
  { id: "cal_gate_2027", name: "GATE 2027 National Examination", url: "https://gate2027.iitm.ac.in/" },
  { id: "cal_upsc_ese", name: "UPSC Engineering Services (ESE)", url: "https://upsc.gov.in/" },
  { id: "cal_ssc_je", name: "SSC Junior Engineer (JE)", url: "https://ssc.gov.in/" },
  { id: "cal_isro_icrb", name: "ISRO ICRB Recruitment", url: "https://www.isro.gov.in/Careers.html" },
  { id: "cal_barc_oces", name: "BARC OCES / DGFS 2027", url: "https://www.barcocesexam.in/" },
];

const MONTHS: Record<string, string> = {
  jan: "01", january: "01",
  feb: "02", february: "02",
  mar: "03", march: "03",
  apr: "04", april: "04",
  may: "05",
  jun: "06", june: "06",
  jul: "07", july: "07",
  aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  oct: "10", october: "10",
  nov: "11", november: "11",
  dec: "12", december: "12",
};

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanWordTrim(value: string, maxLen = 64): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).trim();
}

function extractCurrentFutureDate(text: string): { deadlineText: string | null; deadlineIso: string | null } {
  const currentYear = new Date().getUTCFullYear();
  const dateMatches = text.matchAll(
    /\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(20\d{2})\b/gi
  );

  for (const match of dateMatches) {
    const day = Number(match[1]);
    const monthName = match[2].toLowerCase();
    const year = Number(match[3]);
    const monthNum = MONTHS[monthName];
    if (!monthNum || day < 1 || day > 31) continue;
    // Reject historical years (e.g. "02 January 2012" on legacy footers)
    if (year < currentYear || year > currentYear + 2) continue;
    const iso = `${year}-${monthNum}-${String(day).padStart(2, "0")}`;
    return {
      deadlineText: `${match[1]} ${match[2]} ${year}`,
      deadlineIso: iso,
    };
  }
  return { deadlineText: null, deadlineIso: null };
}

function inferPortalStatus(text: string, fallbackDeadline?: string): {
  applicationStatus: "Open" | "Upcoming / Tentative" | "Closed";
  deadlineText: string;
  deadlineIso: string | null;
} {
  const lower = text.toLowerCase();
  const parsedDate = extractCurrentFutureDate(text);

  if (
    /not\s+(?:currently\s+)?open|applications?\s+(?:are\s+)?closed|last\s+date\s+(?:is\s+)?over|tentatively|to\s+be\s+announced|coming\s+soon/i.test(
      lower
    )
  ) {
    const tentativeWindow = text.match(/tentativ(?:e|ely)\s+[^.;]{4,60}/i)?.[0];
    return {
      applicationStatus: "Upcoming / Tentative",
      deadlineText: cleanWordTrim(parsedDate.deadlineText || tentativeWindow || fallbackDeadline || "Check Official Portal"),
      deadlineIso: parsedDate.deadlineIso,
    };
  }

  if (parsedDate.deadlineIso) {
    const todayIso = new Date().toISOString().split("T")[0];
    if (parsedDate.deadlineIso >= todayIso) {
      return {
        applicationStatus: "Open",
        deadlineText: parsedDate.deadlineText || cleanWordTrim(fallbackDeadline || "Check Official Portal"),
        deadlineIso: parsedDate.deadlineIso,
      };
    }
  }

  return {
    applicationStatus: /apply\s+now|online\s+application|active\s+advertisement|submissions?\s+open/i.test(lower)
      ? "Open"
      : "Upcoming / Tentative",
    deadlineText: cleanWordTrim(fallbackDeadline || "Check Official Portal"),
    deadlineIso: null,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const cronSecret = Deno.env.get("CRON_SECRET") || "";
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ error: "Missing Supabase service configuration" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const adminClient = createClient(supabaseUrl, serviceKey);
  const incomingSecret = req.headers.get("x-cron-secret") || "";
  const authHeader = req.headers.get("authorization") || "";

  let authorized = Boolean(cronSecret && incomingSecret === cronSecret);
  if (!authorized && authHeader.startsWith("Bearer ")) {
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") || serviceKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: isAdmin } = await anonClient.rpc("is_admin");
    authorized = isAdmin === true;
  }

  if (!authorized) {
    return new Response(JSON.stringify({ error: "Unauthorized crawler invocation" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let bodyMode = "opportunities";
  try {
    const body = await req.json();
    if (body?.mode === "calendars" || body?.mode === "all") {
      bodyMode = body.mode;
    }
  } catch {
    // empty body defaults to opportunities
  }

  const logs: string[] = [];
  const results: Array<Record<string, unknown>> = [];
  const calendarChecks: Array<Record<string, unknown>> = [];

  if (bodyMode === "opportunities" || bodyMode === "all") {
    for (const feed of OFFICIAL_WATCHLIST) {
      let httpStatus = 0;
      let applicationStatus: "Open" | "Upcoming / Tentative" | "Closed" =
        feed.defaultStatus || "Upcoming / Tentative";
      let deadlineText = feed.defaultDeadlineText || "Check Official Portal";
      let deadlineIso: string | null = feed.defaultDeadlineIso || null;

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 9000);
        const res = await fetch(feed.officialUrl, {
          signal: controller.signal,
          headers: { "User-Agent": "TerraMatrix-Academy-Crawler/1.1 (+https://terra-matrix-academy.vercel.app)" },
        });
        clearTimeout(timeout);
        httpStatus = res.status;

        if (res.ok) {
          const html = await res.text();
          const plain = stripHtmlToText(html).slice(0, 15000);
          const inferred = inferPortalStatus(plain, feed.defaultDeadlineText);
          if (!feed.defaultStatus) {
            applicationStatus = inferred.applicationStatus;
          }
          if (!feed.defaultDeadlineIso && inferred.deadlineIso) {
            deadlineIso = inferred.deadlineIso;
            deadlineText = inferred.deadlineText;
          }
        }
        logs.push(`[${httpStatus}] ${feed.title} -> ${applicationStatus}`);
      } catch (err) {
        logs.push(`[ERR] ${feed.title}: ${err instanceof Error ? err.message : "Network timeout"}`);
      }

      const { data: existing } = await adminClient
        .from("opportunities")
        .select("id, moderation_status, deadline_text")
        .eq("source_hash", feed.sourceHash)
        .maybeSingle();

      if (existing) {
        await adminClient
          .from("opportunities")
          .update({
            category: feed.category,
            official_url: feed.officialUrl,
            is_rolling: Boolean(feed.isRolling),
            http_status: httpStatus || null,
            http_last_checked_at: new Date().toISOString(),
            ...(httpStatus >= 200 && httpStatus < 400 ? { application_status: applicationStatus } : {}),
            ...(deadlineIso ? { deadline_iso: deadlineIso, deadline_text: deadlineText } : {}),
          })
          .eq("id", existing.id);
        results.push({ sourceHash: feed.sourceHash, action: "updated", httpStatus, applicationStatus });
      } else {
        await adminClient.from("opportunities").insert({
          source_hash: feed.sourceHash,
          title: feed.title,
          organization: feed.organization,
          category: feed.category,
          discipline: feed.discipline,
          deadline_text: deadlineText,
          deadline_iso: deadlineIso,
          is_rolling: Boolean(feed.isRolling),
          application_status: applicationStatus,
          official_url: feed.officialUrl,
          source_feed: feed.sourceFeed,
          description: `Verified official portal feed from ${feed.organization}.`,
          verified: httpStatus >= 200 && httpStatus < 400,
          moderation_status: "pending_review",
          http_status: httpStatus || null,
          http_last_checked_at: new Date().toISOString(),
        });
        results.push({ sourceHash: feed.sourceHash, action: "inserted_pending", httpStatus, applicationStatus });
      }
    }

    // Auto-expire past ISO deadlines
    const todayIso = new Date().toISOString().split("T")[0];
    await adminClient
      .from("opportunities")
      .update({ moderation_status: "expired", application_status: "Closed" })
      .lt("deadline_iso", todayIso)
      .eq("is_rolling", false)
      .neq("moderation_status", "expired");
  }

  if (bodyMode === "calendars" || bodyMode === "all") {
    for (const cal of EXAM_PORTAL_WATCHLIST) {
      let status = 0;
      let detectedNotice = "Reachable";
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(cal.url, {
          signal: controller.signal,
          headers: { "User-Agent": "TerraMatrix-Academy-Crawler/1.1 (+https://terra-matrix-academy.vercel.app)" },
        });
        clearTimeout(timeout);
        status = res.status;
        if (res.ok) {
          const text = stripHtmlToText(await res.text()).slice(0, 10000);
          const dateMatch = extractCurrentFutureDate(text);
          detectedNotice = dateMatch.deadlineText
            ? `Active date found: ${dateMatch.deadlineText}`
            : /admit card|application|notification|result/i.test(text)
            ? "Notification keywords detected"
            : "Portal reachable";
        }
      } catch (err) {
        detectedNotice = err instanceof Error ? err.message : "Network error";
      }
      calendarChecks.push({ id: cal.id, name: cal.name, url: cal.url, httpStatus: status, detectedNotice });
    }
  }

  return new Response(
    JSON.stringify({
      ok: true,
      mode: bodyMode,
      checked: results.length,
      calendarsChecked: calendarChecks.length,
      logs,
      results,
      calendarChecks,
    }),
    {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    }
  );
});
