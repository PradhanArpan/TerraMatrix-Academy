// Supabase Edge Function: Automated Institutional Opportunities & Fellowships Link Verifier & Extractor
// Deploy: npx supabase functions deploy crawl-opportunities
// Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, optional GEMINI_API_KEY, optional CRON_SECRET

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

type WatchFeed = {
  sourceHash: string;
  title: string;
  organization: string;
  category: "Research Fellowship" | "Industrial Internship" | "Hackathon & Competition" | "Scholarship";
  discipline: string;
  officialUrl: string;
  sourceFeed: string;
};

const OFFICIAL_WATCHLIST: WatchFeed[] = [
  {
    sourceHash: "seed_lt_bis_official",
    title: "L&T Build India Scholarship (BIS) & Project Internship",
    organization: "Larsen & Toubro Construction",
    category: "Industrial Internship",
    discipline: "Civil & Infrastructure",
    officialUrl: "https://www.lntecc.com/scholarship-for-engineering-students/",
    sourceFeed: "Official L&T Scholarship Portal",
  },
  {
    sourceHash: "seed_iitk_surge_official",
    title: "IIT Kanpur SURGE Summer Research Fellowship",
    organization: "Indian Institute of Technology Kanpur",
    category: "Research Fellowship",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://www.iitk.ac.in/surge",
    sourceFeed: "IIT Kanpur SURGE Official Portal",
  },
  {
    sourceHash: "seed_csir_crri_summer",
    title: "CSIR-CRRI National Summer Research Internship",
    organization: "Central Road Research Institute (CSIR-CRRI)",
    category: "Research Fellowship",
    discipline: "Civil & Infrastructure",
    officialUrl: "https://crridom.gov.in/content/training-programs",
    sourceFeed: "CSIR-CRRI Training Programmes",
  },
  {
    sourceHash: "seed_aicte_sih_infra",
    title: "Smart India Hackathon (SIH) – Infrastructure & Clean Tech Theme",
    organization: "Ministry of Education & AICTE",
    category: "Hackathon & Competition",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://www.sih.gov.in",
    sourceFeed: "AICTE / MoE SIH Portal",
  },
  {
    sourceHash: "live_iasc_summer_fellowship",
    title: "IASc–INSA–NASI Summer Research Fellowship Programme",
    organization: "Indian Academy of Sciences / INSA / NASI",
    category: "Research Fellowship",
    discipline: "General Engineering & Applied Sciences",
    officialUrl: "https://webjapps.ias.ac.in/fellowship2026/",
    sourceFeed: "IASc National Science Academies",
  },
  {
    sourceHash: "live_isro_careers_icrb",
    title: "ISRO Centralised Recruitment & Research Opportunities",
    organization: "Indian Space Research Organisation (ISRO)",
    category: "Research Fellowship",
    discipline: "Mechanical & Aerospace",
    officialUrl: "https://www.isro.gov.in/Careers.html",
    sourceFeed: "ISRO Careers Official Portal",
  },
];

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferPortalStatus(text: string): {
  applicationStatus: "Open" | "Upcoming / Tentative" | "Closed";
  detectedSnippet: string;
} {
  const lower = text.toLowerCase();
  const tentativeMatch = text.match(/tentative[^.]{0,120}|not\s+(?:currently\s+)?open[^.]{0,100}|will be announced[^.]{0,100}|coming soon[^.]{0,80}/i);
  if (
    /not\s+(?:currently\s+)?open|applications?\s+are\s+closed|last\s+date\s+is\s+over|tentatively/i.test(lower)
  ) {
    return {
      applicationStatus: "Upcoming / Tentative",
      detectedSnippet: tentativeMatch?.[0]?.trim() || "Check official portal notice",
    };
  }
  const openMatch = text.match(/(?:apply\s+before|last\s+date|deadline|closing\s+date)[^.]{0,120}/i);
  if (openMatch) {
    return {
      applicationStatus: "Open",
      detectedSnippet: openMatch[0].trim(),
    };
  }
  return {
    applicationStatus: "Upcoming / Tentative",
    detectedSnippet: "Portal reachable — verify active intake window",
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

  const logs: string[] = [];
  const results: Array<Record<string, unknown>> = [];

  for (const feed of OFFICIAL_WATCHLIST) {
    let httpStatus = 0;
    let applicationStatus: "Open" | "Upcoming / Tentative" | "Closed" = "Upcoming / Tentative";
    let detectedSnippet = "";

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(feed.officialUrl, {
        signal: controller.signal,
        headers: { "User-Agent": "TerraMatrix-Academy-Crawler/1.0 (+https://terra-matrix-academy.vercel.app)" },
      });
      clearTimeout(timeout);
      httpStatus = res.status;

      if (res.ok) {
        const html = await res.text();
        const plain = stripHtmlToText(html).slice(0, 12000);
        const inferred = inferPortalStatus(plain);
        applicationStatus = inferred.applicationStatus;
        detectedSnippet = inferred.detectedSnippet;
      }
      logs.push(`[${httpStatus}] ${feed.title} -> ${applicationStatus}`);
    } catch (err) {
      logs.push(`[ERR] ${feed.title}: ${err instanceof Error ? err.message : "Network timeout"}`);
    }

    const { data: existing } = await adminClient
      .from("opportunities")
      .select("id, moderation_status")
      .eq("source_hash", feed.sourceHash)
      .maybeSingle();

    if (existing) {
      await adminClient
        .from("opportunities")
        .update({
          official_url: feed.officialUrl,
          http_status: httpStatus || null,
          http_last_checked_at: new Date().toISOString(),
          ...(httpStatus >= 200 && httpStatus < 400 ? { application_status: applicationStatus } : {}),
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
        deadline_text: detectedSnippet || "Check Official Portal",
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

  return new Response(JSON.stringify({ ok: true, checked: results.length, logs, results }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
