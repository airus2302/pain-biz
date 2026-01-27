import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
}

function jsonResponse(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  })
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function gradeFromScore(score: number) {
  if (score >= 85) return "A"
  if (score >= 75) return "B"
  if (score >= 65) return "C"
  if (score >= 50) return "D"
  return "F"
}

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const serviceRoleKey = Deno.env.get("SERVICE_ROLE_KEY")
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(500, { error: "Missing Supabase env" })
  }

  const authHeader = request.headers.get("Authorization")
  if (!authHeader) {
    return jsonResponse(401, { error: "Missing Authorization header" })
  }

  const token = authHeader.replace("Bearer ", "")
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  })

  let userId: string | null = null
  if (token === serviceRoleKey) {
    userId = request.headers.get("x-user-id")
  } else {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(token)
    if (userError || !user) {
      return jsonResponse(401, { error: "Invalid JWT" })
    }
    userId = user.id
  }

  if (!userId) {
    return jsonResponse(401, { error: "Missing user id" })
  }

  let payload: { raw_text?: string; profile_context?: Record<string, unknown> }
  try {
    payload = await request.json()
  } catch (_error) {
    return jsonResponse(400, { error: "Invalid JSON" })
  }

  const rawText = payload.raw_text?.trim()
  if (!rawText) {
    return jsonResponse(400, { error: "raw_text is required" })
  }

  const normalizedProblem = rawText.slice(0, 120)
  const baseScore = clampScore(40 + rawText.length / 2)
  const scores = {
    frequency: clampScore(baseScore + 5),
    solutions: clampScore(baseScore - 10),
    market: clampScore(baseScore + 2),
    wtp: clampScore(baseScore - 4),
  }
  const averageScore =
    (scores.frequency + scores.solutions + scores.market + scores.wtp) / 4
  const grade = gradeFromScore(averageScore)

  const { data: painPoint, error: painError } = await supabase
    .from("pain_points")
    .insert({
      user_id: userId,
      raw_text: rawText,
      normalized_problem: normalizedProblem,
      context_jsonb: payload.profile_context ?? null,
    })
    .select("id")
    .single()

  if (painError || !painPoint) {
    return jsonResponse(500, { error: "Failed to save pain point" })
  }

  const { data: run, error: runError } = await supabase
    .from("validation_runs")
    .insert({
      user_id: userId,
      pain_point_id: painPoint.id,
      scores,
      grade,
    })
    .select("id")
    .single()

  if (runError || !run) {
    return jsonResponse(500, { error: "Failed to save run" })
  }

  const evidenceRows = [
    {
      run_id: run.id,
      dimension: "빈도",
      source_name: "커뮤니티 요약",
      source_url: "https://example.com",
      snippet: "유사 불만이 반복적으로 언급됨",
    },
    {
      run_id: run.id,
      dimension: "대체재",
      source_name: "솔루션 리서치",
      source_url: "https://example.com",
      snippet: "비슷한 도구가 존재하지만 해결 범위가 제한적",
    },
  ]

  await supabase.from("evidence").insert(evidenceRows)

  return jsonResponse(200, { runId: run.id })
})
