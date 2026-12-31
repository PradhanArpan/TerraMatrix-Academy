// Supabase Edge Function: Automated Exam Paper & PYQ Batch Ingestion (for n8n & Admin)
// Deploy: npx supabase functions deploy ingest-exam-paper --remote=dhmbdtogiftzijdhxsnl --no-verify-jwt --yes

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

type IncomingQuestion = {
  questionNumber?: number;
  questionType?: "MCQ" | "MSQ" | "NAT";
  topic?: string;
  subtopic?: string;
  difficulty?: "Foundational" | "Intermediate" | "Advanced";
  sourceCitation?: string;
  questionMd: string;
  options?: string[];
  correctIndex?: number;
  correctIndices?: number[];
  natRange?: [number, number];
  natUnit?: string;
  explanationMd?: string;
  formulaLatex?: string;
  examYear?: number;
  isSample?: boolean;
};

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
    return new Response(JSON.stringify({ error: "Unauthorized exam ingestion call" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const payload = await req.json();
    const paperCode = String(payload?.paperCode || payload?.paperSlug || "").trim();
    const paperTitle = String(payload?.paperTitle || payload?.title || "").trim();
    const examFamily = String(payload?.examFamily || "GATE").trim();
    const discipline = String(payload?.discipline || "All Engineering").trim();
    const subjectName = String(payload?.subjectName || discipline).trim();
    const questions = Array.isArray(payload?.questions) ? (payload.questions as IncomingQuestion[]) : [];

    if (!paperCode || !paperTitle || questions.length === 0) {
      return new Response(
        JSON.stringify({ error: "paperCode, paperTitle, and non-empty questions[] are required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: paperRow, error: paperErr } = await adminClient
      .from("exam_papers")
      .upsert(
        {
          paper_code: paperCode,
          exam_family: examFamily,
          discipline,
          subject_name: subjectName,
          paper_title: paperTitle,
          exam_year: payload?.examYear ? Number(payload.examYear) : null,
          shift_set: payload?.shiftSet || null,
          duration_minutes: Number(payload?.durationMinutes || 180),
          total_marks: Number(payload?.totalMarks || questions.length),
          question_count: questions.length,
          is_published: payload?.isPublished === true,
        },
        { onConflict: "paper_code" }
      )
      .select("id")
      .single();

    if (paperErr || !paperRow) {
      throw new Error(paperErr?.message || "Failed to upsert exam_papers row.");
    }

    const formattedQuestions = questions.map((q, idx) => ({
      paper_id: paperRow.id,
      track_code: paperCode,
      question_number: Number(q.questionNumber || idx + 1),
      question_type: q.questionType || "MCQ",
      topic: String(q.topic || "General").trim(),
      subtopic: q.subtopic || null,
      difficulty:
        q.difficulty === "Foundational" || q.difficulty === "Advanced" ? q.difficulty : "Intermediate",
      question_md: String(q.questionMd || "").trim(),
      options_json: Array.isArray(q.options) ? q.options : [],
      correct_index: typeof q.correctIndex === "number" ? q.correctIndex : 0,
      correct_indices: Array.isArray(q.correctIndices) ? q.correctIndices : null,
      nat_min: Array.isArray(q.natRange) ? q.natRange[0] : null,
      nat_max: Array.isArray(q.natRange) ? q.natRange[1] : null,
      nat_unit: q.natUnit || null,
      explanation_md: String(q.explanationMd || "Verified solution provided by TerraMatrix Academy.").trim(),
      formula_latex: q.formulaLatex || null,
      source_citation: q.sourceCitation || `${examFamily} Official Paper`,
      exam_year: q.examYear ? Number(q.examYear) : payload?.examYear ? Number(payload.examYear) : null,
      is_sample: q.isSample !== false,
    }));

    const { error: qErr } = await adminClient
      .from("exam_questions")
      .upsert(formattedQuestions, { onConflict: "paper_id,question_number" });

    if (qErr) {
      throw new Error(qErr.message);
    }

    return new Response(
      JSON.stringify({
        ok: true,
        paperId: paperRow.id,
        paperCode,
        insertedQuestions: formattedQuestions.length,
        published: payload?.isPublished === true,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Ingestion error" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
