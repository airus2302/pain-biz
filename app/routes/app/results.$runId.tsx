import { data, redirect } from "react-router"

import type { Route } from "./+types/results.$runId"
import { AppShell } from "~/components/app-shell"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { requireUser } from "~/lib/auth.server"
import { ScoreBreakdown } from "~/components/charts/score-breakdown"

const dimensionLabels = [
  { key: "frequency", label: "빈도" },
  { key: "solutions", label: "대체재" },
  { key: "market", label: "시장" },
  { key: "wtp", label: "지불의사" },
]

export function meta({}: Route.MetaArgs) {
  return [
    { title: "검증 결과 | Validated Opportunity" },
    { name: "description", content: "근거 기반 점수와 Evidence를 확인하세요." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const { data: run } = await supabase
    .from("validation_runs")
    .select("id, scores, grade")
    .eq("id", params.runId ?? "")
    .eq("user_id", userId)
    .maybeSingle()

  const { data: evidence } = await supabase
    .from("evidence")
    .select("dimension, source_name, source_url, snippet, collected_at")
    .eq("run_id", params.runId ?? "")
    .order("collected_at", { ascending: false })

  return data(
    {
      runId: params.runId,
      run,
      evidence: evidence ?? [],
    },
    { headers }
  )
}

export async function action({ request, params }: Route.ActionArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const { data: run } = await supabase
    .from("validation_runs")
    .select("id, pain_point_id")
    .eq("id", params.runId ?? "")
    .eq("user_id", userId)
    .maybeSingle()

  if (!run) {
    return data({ error: "Run을 찾을 수 없습니다." }, { headers })
  }

  const { data: painPoint } = await supabase
    .from("pain_points")
    .select("raw_text")
    .eq("id", run.pain_point_id)
    .maybeSingle()

  const title = painPoint?.raw_text?.slice(0, 40) ?? "새 아이디어"
  const { data: idea } = await supabase
    .from("ideas")
    .insert({
      user_id: userId,
      title,
      summary: painPoint?.raw_text ?? null,
      status: "검증 중",
    })
    .select("id")
    .single()

  if (idea?.id) {
    await supabase
      .from("validation_runs")
      .update({ idea_id: idea.id })
      .eq("id", run.id)
  }

  if (idea?.id) {
    throw redirect(`/app/idea/${idea.id}`, { headers })
  }

  throw redirect("/app/backlog", { headers })
}

export default function Results({ loaderData }: Route.ComponentProps) {
  const scores = (loaderData.run?.scores ?? {
    frequency: 0,
    solutions: 0,
    market: 0,
    wtp: 0,
  }) as Record<string, number>
  const evidence = loaderData.evidence as Array<{
    dimension: string
    source_name: string
    source_url: string | null
    snippet: string | null
    collected_at: string | null
  }>
  const totalScore = Object.values(scores).reduce((sum, value) => sum + value, 0)
  const averageScore = Math.round(totalScore / Object.keys(scores).length)
  const grade = loaderData.run?.grade ?? "-"
  const hasRun = Boolean(loaderData.run)

  return (
    <AppShell
      title="검증 결과"
      description={`Run ID: ${loaderData.runId}`}
      actions={<Badge variant="secondary">추정값 기반</Badge>}
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>총점</CardTitle>
            <CardDescription>0~100 기준, Evidence 기반 점수</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-4xl font-heading">
                  {hasRun ? averageScore : "-"}
                </p>
                <p className="text-sm text-muted-foreground">Letter Grade</p>
              </div>
              <Badge className="text-lg" variant="secondary">
                {grade}
              </Badge>
            </div>
            <div className="grid gap-3">
              {dimensionLabels.map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium">
                    {scores[item.key] ?? 0}
                  </span>
                </div>
              ))}
            </div>
            <form method="post">
              <Button className="w-full" type="submit">
                백로그 저장
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>점수 산출 요약</CardTitle>
            <CardDescription>
              Evidence 수량과 최근성을 반영해 점수를 계산했습니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>• 빈도: 최근 90일 내 언급량 기준</p>
            <p>• 대체재: 솔루션 수와 차별화 가능성</p>
            <p>• 시장/지불의사: 온보딩 정보 기반 추정</p>
            <p className="text-xs text-muted-foreground">Pro 기능은 준비 중입니다.</p>
          </CardContent>
        </Card>
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>점수 분포</CardTitle>
            <CardDescription>4축 점수를 막대 그래프로 확인합니다.</CardDescription>
          </CardHeader>
          <CardContent>
            <ScoreBreakdown scores={scores} />
          </CardContent>
        </Card>
      </div>

      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Evidence</CardTitle>
          <CardDescription>근거 없는 주장 없이, 출처를 명확히 노출합니다.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {evidence.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              아직 수집된 Evidence가 없습니다. 검증이 완료되면 자동으로 채워집니다.
            </div>
          ) : (
            evidence.map((item) => (
              <div
                key={`${item.dimension}-${item.source_name}`}
                className="rounded-xl border border-border bg-card p-4 text-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{item.dimension}</span>
                  <span className="text-xs text-muted-foreground">
                    수집 {item.collected_at ?? "-"}
                  </span>
                </div>
                <p className="mt-2 font-medium">{item.source_name}</p>
                <p className="mt-1 text-muted-foreground">
                  {item.snippet ?? "근거 요약이 준비 중입니다."}
                </p>
                {item.source_url ? (
                  <a
                    className="mt-3 inline-flex text-xs text-primary underline underline-offset-4"
                    href={item.source_url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    출처 열기
                  </a>
                ) : (
                  <span className="mt-3 inline-flex text-xs text-muted-foreground">
                    링크 준비 중
                  </span>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </AppShell>
  )
}
