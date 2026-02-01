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

function normalizeSentence(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ""
  const firstSentence = trimmed.split(/[.!?\n]/)[0] ?? trimmed
  return firstSentence.replace(/["'“”‘’]/g, "").replace(/\s+/g, " ").trim()
}

function extractKeywords(value: string) {
  const cleaned = value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
  if (!cleaned) return []

  const stopwords = new Set([
    "그리고",
    "하지만",
    "또한",
    "그런데",
    "그래서",
    "때문에",
    "합니다",
    "합니다",
    "했다",
    "하는",
    "되다",
    "있다",
  ])

  const unique = new Set<string>()
  const tokens = cleaned.split(" ").filter((token) => token.length > 1)
  for (const token of tokens) {
    if (stopwords.has(token)) continue
    if (unique.size >= 7) break
    unique.add(token)
  }

  return [...unique]
}

function buildNormalizedProblem(rawText: string, keywords: string[]) {
  if (keywords.length >= 1) {
    const phrase = keywords.slice(0, 3).join(" ")
    return `${phrase} 문제`.trim().slice(0, 120)
  }
  return normalizeSentence(rawText).slice(0, 120)
}

function dedupeEvidence(
  items: Array<{ title?: string; link?: string; snippet?: string }>
) {
  const seenUrls = new Set<string>()
  const seenHosts = new Set<string>()
  const deduped: Array<{ title?: string; link?: string; snippet?: string }> = []

  for (const item of items) {
    const url = item.link?.trim() ?? ""
    let hostKey = ""
    if (url) {
      try {
        hostKey = new URL(url).host
      } catch (_error) {
        hostKey = ""
      }
    }

    const urlKey = url.toLowerCase()
    if (urlKey && seenUrls.has(urlKey)) continue
    if (hostKey && seenHosts.has(hostKey)) continue

    if (urlKey) seenUrls.add(urlKey)
    if (hostKey) seenHosts.add(hostKey)
    deduped.push(item)
  }

  return deduped
}

async function fetchEvidence(query: string) {
  const provider = Deno.env.get("EVIDENCE_PROVIDER") ?? "kr-news"
  const fallbackTerms: string[] = []
  if (query.includes("회의")) fallbackTerms.push("회의")
  if (query.includes("일정")) fallbackTerms.push("일정")
  if (query.includes("조율")) fallbackTerms.push("조율")
  if (query.includes("캘린더")) fallbackTerms.push("캘린더")
  if (query.includes("업무")) fallbackTerms.push("업무")
  if (query.includes("협업")) fallbackTerms.push("협업")
  const fallbackQuery =
    fallbackTerms.length > 0 ? fallbackTerms.join(" ") : "업무 생산성"
  if (provider === "serpapi") {
    const apiKey = Deno.env.get("SERPAPI_API_KEY")
    if (!apiKey) {
      throw new Error("Missing SERPAPI_API_KEY")
    }

    const url = new URL("https://serpapi.com/search.json")
    url.searchParams.set("engine", "google")
    url.searchParams.set("q", query)
    url.searchParams.set("num", "4")
    url.searchParams.set("api_key", apiKey)

    const response = await fetch(url.toString())
    if (!response.ok) {
      throw new Error(`SerpAPI error ${response.status}`)
    }

    const json = (await response.json()) as {
      organic_results?: Array<{ title?: string; link?: string; snippet?: string }>
    }

    return json.organic_results ?? []
  }

  if (provider === "kr-news") {
    const keywords = query
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 1)
    const fallbackKeywords = fallbackQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 1)
    const scoringKeywords = keywords.length > 0 ? keywords : fallbackKeywords

    const extractTag = (value: string, tag: string) =>
      value.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`))?.[1]

    const extractCdata = (value: string, tag: string) =>
      value.match(new RegExp(`<${tag}><!\\[CDATA\\[(.*?)\\]\\]><\\/${tag}>`))?.[1]

    const parseRssItems = (xml: string) => {
      const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
      return items.map((match) => {
        const item = match[1]
        const title = extractCdata(item, "title") ?? extractTag(item, "title")
        const link = extractTag(item, "link")
        const description =
          extractCdata(item, "description") ?? extractTag(item, "description")
        return {
          title,
          link,
          snippet: description?.replace(/<[^>]+>/g, "") ?? "",
        }
      })
    }

    const resolveNewsLink = async (link?: string) => {
      if (!link || !link.includes("news.google.com/rss/articles")) {
        return link
      }
      try {
        const response = await fetch(link, { redirect: "manual" })
        return response.headers.get("location") ?? link
      } catch (_error) {
        return link
      }
    }

    const fetchGoogleNews = async (value: string) => {
      const newsUrl = new URL("https://news.google.com/rss/search")
      newsUrl.searchParams.set("q", value)
      newsUrl.searchParams.set("hl", "ko")
      newsUrl.searchParams.set("gl", "KR")
      newsUrl.searchParams.set("ceid", "KR:ko")
      const response = await fetch(newsUrl.toString())
      if (!response.ok) {
        console.error("Google News RSS failed", response.status)
        return []
      }
      const xml = await response.text()
      const items = parseRssItems(xml)
      const resolved = await Promise.all(
        items.map(async (item) => ({
          ...item,
          link: await resolveNewsLink(item.link),
        }))
      )
      return resolved
    }

    const fetchKoreanFeeds = async () => {
      const feeds = [
        "https://rss.etnews.com/Section901.xml",
        "https://www.bloter.net/feed",
        "https://www.itworld.co.kr/rss",
        "https://www.hankyung.com/feed/it",
      ]
      const items: Array<{ title?: string; link?: string; snippet?: string }> = []
      for (const feed of feeds) {
        try {
          const response = await fetch(feed)
          if (!response.ok) {
            console.error("KR feed failed", feed, response.status)
            continue
          }
          const xml = await response.text()
          items.push(...parseRssItems(xml))
        } catch (error) {
          console.error("KR feed error", feed, error)
        }
      }
      return items
    }

    const scoreResults = (
      items: Array<{ title?: string; link?: string; snippet?: string }>,
      terms: string[]
    ) => {
      if (terms.length === 0) {
        return items
      }
      const scored = items.map((result) => {
        const haystack = `${result.title ?? ""} ${result.snippet ?? ""}`.toLowerCase()
        const matchCount = terms.reduce(
          (count, term) => (haystack.includes(term) ? count + 1 : count),
          0
        )
        const lengthBoost = matchCount > 0 ? Math.min(haystack.length / 80, 5) : 0
        const score = matchCount * 10 + lengthBoost
        return { result, score }
      })
      scored.sort((a, b) => b.score - a.score)
      const filtered = scored.filter((item) => item.score > 0).map((item) => item.result)
      return filtered.length > 0 ? filtered : items
    }

    const googleNews = await fetchGoogleNews(query)
    const feeds = await fetchKoreanFeeds()
    const collected = [...googleNews, ...feeds]
    const scored = scoreResults(collected, scoringKeywords)
    if (scored.length > 0) {
      return scored
    }

    const fallbackNews = await fetchGoogleNews(fallbackQuery)
    const fallbackFeeds = await fetchKoreanFeeds()
    const fallbackCollected = [...fallbackNews, ...fallbackFeeds]
    const fallbackScored = scoreResults(fallbackCollected, fallbackKeywords)
    if (fallbackScored.length > 0) {
      return fallbackScored
    }

    console.error("Korean evidence results empty")
    return []
  }

  if (provider === "public") {
    const keywords = query
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 1)
    const asciiKeywords = keywords.filter((term) => /[a-z0-9]/i.test(term))
    const fallbackKeywords = fallbackQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 1)
    const scoringKeywords = asciiKeywords.length > 0 ? asciiKeywords : fallbackKeywords

    const fetchHn = async (value: string) => {
      const hnUrl = new URL("https://hn.algolia.com/api/v1/search")
      hnUrl.searchParams.set("query", value)
      hnUrl.searchParams.set("tags", "story")
      hnUrl.searchParams.set("hitsPerPage", "4")
      const hnResponse = await fetch(hnUrl.toString(), {
        headers: { Accept: "application/json" },
      })
      if (!hnResponse.ok) {
        console.error("HN fetch failed", hnResponse.status)
        return []
      }
      const hnJson = (await hnResponse.json()) as {
        hits?: Array<{
          title?: string
          url?: string
          story_text?: string
          objectID?: string
        }>
      }
      return (hnJson.hits ?? []).map((hit) => ({
        title: hit.title,
        link: hit.url ?? `https://news.ycombinator.com/item?id=${hit.objectID}`,
        snippet: hit.story_text ?? "HN 커뮤니티 스레드",
      }))
    }

    const fetchLobsters = async (value: string) => {
      const lobstersUrl = new URL("https://lobste.rs/search.json")
      lobstersUrl.searchParams.set("q", value)
      const lobstersResponse = await fetch(lobstersUrl.toString(), {
        headers: { Accept: "application/json" },
      })
      if (!lobstersResponse.ok) {
        console.error("Lobsters fetch failed", lobstersResponse.status)
        return []
      }
      const lobstersJson = (await lobstersResponse.json()) as Array<{
        title?: string
        url?: string
        short_id?: string
        description?: string
      }>
      return lobstersJson.map((item) => ({
        title: item.title,
        link: item.url ?? (item.short_id ? `https://lobste.rs/s/${item.short_id}` : undefined),
        snippet: item.description ?? "Lobsters 커뮤니티 스레드",
      }))
    }

    const fetchStack = async (value: string) => {
      const stackUrl = new URL("https://api.stackexchange.com/2.3/search/advanced")
      stackUrl.searchParams.set("order", "desc")
      stackUrl.searchParams.set("sort", "relevance")
      stackUrl.searchParams.set("q", value)
      stackUrl.searchParams.set("site", "workplace")
      stackUrl.searchParams.set("pagesize", "4")
      const stackResponse = await fetch(stackUrl.toString(), {
        headers: { Accept: "application/json" },
      })
      if (!stackResponse.ok) {
        console.error("StackExchange fetch failed", stackResponse.status)
        return []
      }
      const stackJson = (await stackResponse.json()) as {
        items?: Array<{ title?: string; link?: string }>
      }
      return (stackJson.items ?? []).map((item) => ({
        title: item.title,
        link: item.link,
        snippet: "Stack Exchange 질문",
      }))
    }

    const fetchLemmy = async (value: string) => {
      const lemmyUrl = new URL("https://lemmy.world/api/v3/search")
      lemmyUrl.searchParams.set("q", value)
      lemmyUrl.searchParams.set("type_", "Posts")
      lemmyUrl.searchParams.set("limit", "4")
      const lemmyResponse = await fetch(lemmyUrl.toString(), {
        headers: { Accept: "application/json" },
      })
      if (!lemmyResponse.ok) {
        console.error("Lemmy fetch failed", lemmyResponse.status)
        return []
      }
      const lemmyJson = (await lemmyResponse.json()) as {
        posts?: Array<{ post?: { name?: string; ap_id?: string; body?: string } }>
      }
      return (lemmyJson.posts ?? []).map((item) => ({
        title: item.post?.name,
        link: item.post?.ap_id,
        snippet: item.post?.body?.slice(0, 140) ?? "Lemmy 커뮤니티 언급",
      }))
    }
    const collectResults = async (value: string) => {
      const collected: Array<{ title?: string; link?: string; snippet?: string }> = []
      try {
        collected.push(...(await fetchHn(value)))
      } catch (error) {
        console.error("HN fetch error", error)
      }
      try {
        collected.push(...(await fetchLobsters(value)))
      } catch (error) {
        console.error("Lobsters fetch error", error)
      }
      try {
        collected.push(...(await fetchStack(value)))
      } catch (error) {
        console.error("StackExchange fetch error", error)
      }
      try {
        collected.push(...(await fetchLemmy(value)))
      } catch (error) {
        console.error("Lemmy fetch error", error)
      }
      return collected
    }

    const scoreResults = (
      items: Array<{ title?: string; link?: string; snippet?: string }>,
      terms: string[]
    ) => {
      if (terms.length === 0) {
        return items
      }
      const scored = items.map((result) => {
        const haystack = `${result.title ?? ""} ${result.snippet ?? ""}`.toLowerCase()
        const matchCount = terms.reduce(
          (count, term) => (haystack.includes(term) ? count + 1 : count),
          0
        )
        const lengthBoost = matchCount > 0 ? Math.min(haystack.length / 80, 5) : 0
        const score = matchCount * 10 + lengthBoost
        return { result, score }
      })
      scored.sort((a, b) => b.score - a.score)
      const filtered = scored.filter((item) => item.score > 0).map((item) => item.result)
      return filtered.length > 0 ? filtered : items
    }

    const collected = await collectResults(query)
    const scored = scoreResults(collected, scoringKeywords)

    if (fallbackQuery) {
      const fallbackCollected = await collectResults(fallbackQuery)
      const fallbackScored = scoreResults(fallbackCollected, fallbackKeywords)
      if (fallbackScored.length > 0) {
        return fallbackScored
      }
    }

    if (scored.length === 0) {
      console.error("Public evidence results empty")
    }

    return scored
  }

  if (provider !== "perplexity") {
    return []
  }

  const apiKey = Deno.env.get("PERPLEXITY_API_KEY")
  if (!apiKey) {
    throw new Error("Missing PERPLEXITY_API_KEY")
  }

  const model = Deno.env.get("PERPLEXITY_MODEL") ?? "sonar"
  const body = {
    model,
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "You are an analyst. Return 3-5 evidence items with title, url, and snippet. Prefer Korean sources if possible.",
      },
      {
        role: "user",
        content: `Query: ${query}`,
      },
    ],
  }

  const response = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Perplexity error ${response.status}`)
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
    citations?: string[]
  }

  const content = json.choices?.[0]?.message?.content ?? ""
  let parsed: Array<{ title?: string; url?: string; snippet?: string }> = []
  try {
    const asJson = JSON.parse(content)
    if (Array.isArray(asJson)) {
      parsed = asJson
    }
  } catch (_error) {
    parsed = []
  }

  if (parsed.length > 0) {
    return parsed.map((item) => ({
      title: item.title,
      link: item.url,
      snippet: item.snippet,
    }))
  }

  const citations = json.citations ?? []
  return citations.slice(0, 4).map((link) => ({
    title: "Perplexity 출처",
    link,
    snippet: "Perplexity에서 수집한 참고 링크입니다.",
  }))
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

  const keywords = extractKeywords(rawText)
  const normalizedProblem = buildNormalizedProblem(rawText, keywords)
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

  const dimensions = ["빈도", "대체재", "시장", "지불의사"]
  let evidenceRows: Array<Record<string, unknown>> = []

  try {
    const provider = Deno.env.get("EVIDENCE_PROVIDER") ?? "public"
    const query = keywords.length > 0 ? keywords.join(" ") : rawText
    const results = dedupeEvidence(await fetchEvidence(query))
    evidenceRows = results.slice(0, 4).map((result, index) => ({
      run_id: run.id,
      dimension: dimensions[index] ?? "기타",
      source_name: result.title ?? "검색 결과",
      source_url: result.link ?? null,
      snippet: result.snippet ?? null,
      metric_jsonb: { rank: index + 1, provider },
    }))
  } catch (error) {
    console.error("Evidence fetch failed", error)
    evidenceRows = []
  }

  if (evidenceRows.length === 0) {
    evidenceRows = [
      {
        run_id: run.id,
        dimension: "빈도",
        source_name: "커뮤니티 요약",
        source_url: "https://example.com",
        snippet: "유사 불만이 반복적으로 언급됨",
        metric_jsonb: { provider: "fallback" },
      },
      {
        run_id: run.id,
        dimension: "대체재",
        source_name: "솔루션 리서치",
        source_url: "https://example.com",
        snippet: "비슷한 도구가 존재하지만 해결 범위가 제한적",
        metric_jsonb: { provider: "fallback" },
      },
    ]
  }

  await supabase.from("evidence").insert(evidenceRows)

  return jsonResponse(200, { runId: run.id })
})
