import { ArrowRight, BarChart3, ExternalLink, FileText, Grip, Sparkles } from "lucide-react"
import { data, redirect } from "react-router"

import { AppShell } from "~/components/app-shell"
import { ScoreBreakdown } from "~/components/charts/score-breakdown"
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
import type { Route } from "./+types/results.$runId"

const dimensionLabels = [
  { key: "frequency", label: "빈도 (Frequency)", color: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500" },
  { key: "solutions", label: "대체재 (Solutions)", color: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500" },
  { key: "market", label: "시장 (Market)", color: "text-blue-600 dark:text-blue-400", bar: "bg-blue-500" },
  { key: "wtp", label: "지불의사 (WTP)", color: "text-purple-600 dark:text-purple-400", bar: "bg-purple-500" },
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
      title="검증 결과 리포트"
      description="수집된 데이터와 AI 분석을 기반으로 산출된 점수입니다."
      actions={
        <div className="flex items-center gap-2">
            <Badge variant="outline" className="h-7 border-primary/20 bg-primary/5 text-primary">
                AI Powered Analysis
            </Badge>
            <Badge variant="secondary" className="h-7">추정값 기반</Badge>
        </div>
      }
    >
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
            <Card className="border border-border shadow-sm">
            <CardHeader className="pb-4 border-b border-border/50">
                <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-muted-foreground" />
                    종합 점수
                </CardTitle>
                <Badge className="text-xl font-bold px-4 py-1.5" variant={averageScore >= 80 ? 'default' : 'secondary'}>
                    Grade {grade}
                </Badge>
                </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
                <div className="flex flex-col items-center justify-center py-4">
                    <span className="text-6xl font-heading font-extrabold tracking-tighter text-foreground">{hasRun ? averageScore : "-"}</span>
                    <span className="text-sm text-muted-foreground font-medium uppercase tracking-widest mt-2">Overall Score</span>
                </div>
                
                <div className="grid gap-6">
                {dimensionLabels.map((item) => (
                    <div key={item.key} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-muted-foreground flex items-center gap-2">
                            {item.label}
                        </span>
                        <span className={`font-bold font-heading ${item.color}`}>
                        {scores[item.key] ?? 0}
                        </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-secondary/50 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${item.bar}`} 
                            style={{ width: `${scores[item.key] ?? 0}%` }} 
                        />
                    </div>
                    </div>
                ))}
                </div>
                
                <form method="post" className="pt-2">
                <Button className="w-full h-12 text-base shadow-md font-semibold" size="lg" type="submit">
                    <Sparkles className="w-4 h-4 mr-2" />
                    아이디어 백로그에 저장하기
                </Button>
                </form>
            </CardContent>
            </Card>

            <Card className="border border-border shadow-sm bg-muted/20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                    <FileText className="w-4 h-4" />
                    점수 산출 기준
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm text-muted-foreground">
                <div className="flex gap-2">
                    <span className="font-bold text-foreground min-w-[60px]">빈도:</span>
                    <span>최근 90일 내 소셜/커뮤니티 내 유사 키워드 언급량 및 급상승 추이</span>
                </div>
                <div className="flex gap-2">
                    <span className="font-bold text-foreground min-w-[60px]">대체재:</span>
                    <span>기존 해결책의 존재 여부와 사용자의 만족도 (틈새 시장 가능성)</span>
                </div>
                <div className="flex gap-2">
                    <span className="font-bold text-foreground min-w-[60px]">시장:</span>
                    <span>입력된 프로필(산업/직무) 기반의 TAM/SAM 추정치 (Beta)</span>
                </div>
            </CardContent>
            </Card>
        </div>

        <Card className="border border-border h-fit shadow-sm sticky top-24">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Grip className="w-5 h-5 text-muted-foreground" />
                Evidence 리스트
            </CardTitle>
            <CardDescription>점수 산출에 활용된 실제 데이터 출처입니다.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2 custom-scrollbar">
            {evidence.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/60 bg-muted/10 p-8 text-center text-sm text-muted-foreground">
                <p>아직 수집된 Evidence가 없습니다.</p>
                <p className="mt-1 text-xs opacity-70">검증 엔진이 데이터를 수집하는 중일 수 있습니다.</p>
              </div>
            ) : (
              evidence.map((item, idx) => (
                <div
                  key={`${item.dimension}-${item.source_name}-${idx}`}
                  className="group rounded-lg border border-border/60 bg-card p-4 text-sm transition-all hover:border-border hover:shadow-sm"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-normal text-muted-foreground uppercase tracking-wider">
                        {item.dimension}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">
                      {item.collected_at ? new Date(item.collected_at).toLocaleDateString() : "-"}
                    </span>
                  </div>
                  <p className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">{item.source_name}</p>
                  <p className="text-muted-foreground leading-relaxed text-xs mb-3 line-clamp-3">
                    {item.snippet ?? "상세 내용이 없습니다."}
                  </p>
                  {item.source_url ? (
                    <a
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline underline-offset-4"
                      href={item.source_url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      원문 보기 <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="inline-flex text-xs text-muted-foreground opacity-50 cursor-not-allowed">
                      링크 없음
                    </span>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
