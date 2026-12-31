// Supabase Edge Function: Grounded Topic Q&A Tutor (Pillar 4)
// Deploy: npx supabase functions deploy knowledge-tutor --remote=dhmbdtogiftzijdhxsnl --no-verify-jwt --yes
// Supports:
//   1) OpenAI-compatible / Nemotron chat endpoint via secrets: LLM_API_URL, LLM_API_KEY, LLM_MODEL
//   2) Google Gemini via secret: GEMINI_API_KEY
//   3) Zero-cost deterministic grounded citation fallback when no LLM secret is set

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type ContextSnippet = {
  source: string;
  text: string;
};

function deterministicGroundedReply(
  topicTitle: string,
  question: string,
  contextBlocks: ContextSnippet[]
): { answer: string; citations: string[]; mode: "local-grounded" } {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const scored = contextBlocks
    .map((block) => {
      const hay = `${block.source} ${block.text}`.toLowerCase();
      const score = words.reduce((acc, word) => acc + (hay.includes(word) ? 1 : 0), 0);
      return { block, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (scored.length === 0) {
    return {
      mode: "local-grounded",
      citations: contextBlocks.slice(0, 2).map((b) => b.source),
      answer: `Not directly verified in the current "${topicTitle}" reference pack. Ask about governing equations, physical assumptions, standard clauses, exam traps, or verification steps covered in this topic pack.`,
    };
  }

  const lines = scored.map((item) => `• [${item.block.source}] ${item.block.text}`).join("\n");
  return {
    mode: "local-grounded",
    citations: Array.from(new Set(scored.map((s) => s.block.source))),
    answer: `Grounded notes from "${topicTitle}":\n\n${lines}`,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const topicSlug = String(body?.topicSlug || "").trim();
    const topicTitle = String(body?.topicTitle || "TerraMatrix Topic").trim();
    const question = String(body?.question || "").trim();
    const clientContext = Array.isArray(body?.contextBlocks) ? (body.contextBlocks as ContextSnippet[]) : [];

    if (!question || question.length < 2) {
      return new Response(JSON.stringify({ error: "Please enter a clear topic question." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const llmApiUrl = Deno.env.get("LLM_API_URL") || "";
    const llmApiKey = Deno.env.get("LLM_API_KEY") || "";
    const llmModel = Deno.env.get("LLM_MODEL") || "";
    const geminiKey = Deno.env.get("GEMINI_API_KEY") || "";

    const mergedContext: ContextSnippet[] = [...clientContext];

    if (supabaseUrl && anonKey && topicSlug) {
      try {
        const client = createClient(supabaseUrl, anonKey);
        const { data: pack } = await client
          .from("topic_studio_packs")
          .select("brief_markdown, study_guide_sections, sources")
          .eq("slug", topicSlug)
          .eq("is_published", true)
          .maybeSingle();

        if (pack?.brief_markdown) {
          mergedContext.unshift({
            source: Array.isArray(pack.sources) && pack.sources[0] ? String(pack.sources[0]) : topicTitle,
            text: String(pack.brief_markdown),
          });
        }
      } catch {
        // Ignore if table not yet seeded
      }
    }

    const contextText = mergedContext
      .slice(0, 12)
      .map((c, i) => `[Source ${i + 1}: ${c.source}]\n${c.text}`)
      .join("\n\n");

    const systemInstruction = `You are TerraMatrix Academy's grounded subject tutor for "${topicTitle}".
Answer strictly using the reference context below and standard textbook formulas in KaTeX ($...$). Cite sources inline like [IS 1893 Cl. 6.4.2]. If the question falls outside the verified reference context, explicitly say: "Not verified in the current reference pack." Keep the answer concise, technical, and educational.`;

    // Priority 1: OpenAI-compatible chat provider (e.g. NVIDIA Nemotron endpoint / vLLM / OpenRouter via LLM_API_URL, LLM_API_KEY, LLM_MODEL)
    if (llmApiUrl && llmApiKey && llmModel) {
      const llmRes = await fetch(llmApiUrl, {
        method: "POST",
        signal: AbortSignal.timeout(30000),
        headers: {
          Authorization: `Bearer ${llmApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: llmModel,
          temperature: 0.2,
          max_tokens: 700,
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: `REFERENCE CONTEXT:\n${contextText}\n\nSTUDENT QUESTION:\n${question}` },
          ],
        }),
      });

      if (llmRes.ok) {
        const llmData = await llmRes.json();
        const answerText = String(llmData?.choices?.[0]?.message?.content ?? "").trim();
        if (answerText) {
          return new Response(
            JSON.stringify({
              ok: true,
              mode: "llm-grounded",
              model: llmModel,
              citations: Array.from(new Set(mergedContext.slice(0, 4).map((c) => c.source))),
              answer: answerText,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Priority 2: Optional Gemini endpoint if GEMINI_API_KEY is configured
    if (geminiKey) {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `${systemInstruction}\n\nREFERENCE CONTEXT:\n${contextText}\n\nSTUDENT QUESTION:\n${question}`,
                  },
                ],
              },
            ],
            generationConfig: { temperature: 0.2, maxOutputTokens: 700 },
          }),
        }
      );

      if (geminiRes.ok) {
        const geminiData = await geminiRes.json();
        const answerText = String(geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ?? "").trim();
        if (answerText) {
          return new Response(
            JSON.stringify({
              ok: true,
              mode: "gemini-grounded",
              citations: Array.from(new Set(mergedContext.slice(0, 4).map((c) => c.source))),
              answer: answerText,
            }),
            { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      }
    }

    // Priority 3: Deterministic grounded excerpt retrieval (works offline / $0 cost)
    const fallback = deterministicGroundedReply(topicTitle, question, mergedContext);
    return new Response(JSON.stringify({ ok: true, ...fallback }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Tutor request failed" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
