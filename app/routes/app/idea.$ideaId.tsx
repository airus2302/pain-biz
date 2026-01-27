import { data } from "react-router"

import type { Route } from "./+types/idea.$ideaId"
import { AppShell } from "~/components/app-shell"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import { Textarea } from "~/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Separator } from "~/components/ui/separator"
import { requireUser } from "~/lib/auth.server"
import { TrendChart } from "~/components/charts/trend-chart"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "아이디어 상세 | Validated Opportunity" },
    { name: "description", content: "아이디어 상태와 히스토리를 확인합니다." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const { data: idea } = await supabase
    .from("ideas")
    .select("id, title, summary, status, tags")
    .eq("id", params.ideaId ?? "")
    .eq("user_id", userId)
    .maybeSingle()

  const { data: runs } = await supabase
    .from("validation_runs")
    .select("created_at, scores")
    .eq("idea_id", params.ideaId ?? "")
    .order("created_at", { ascending: true })

  return data({ ideaId: params.ideaId, idea, runs: runs ?? [] }, { headers })
}

export async function action({ request, params }: Route.ActionArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const formData = await request.formData()
  await supabase
    .from("ideas")
    .update({
      title: formData.get("title")?.toString() ?? "",
      summary: formData.get("summary")?.toString() ?? null,
    })
    .eq("id", params.ideaId ?? "")
    .eq("user_id", userId)

  return data({ saved: true }, { headers })
}

export default function IdeaDetail({ loaderData }: Route.ComponentProps) {
  const idea = loaderData.idea as {
    title: string
    summary: string | null
    status: string | null
    tags: string[] | null
  } | null
  const runs = (loaderData.runs ?? []) as Array<{
    created_at: string | null
    scores: Record<string, number> | null
  }>
  const tags = idea?.tags ?? []
  const runTrend = runs.map((run) => {
    const values = Object.values(run.scores ?? {})
    const total = values.reduce((sum, value) => sum + value, 0)
    const average = values.length ? Math.round(total / values.length) : 0
    return {
      date: run.created_at?.slice(0, 10) ?? "",
      total: average,
    }
  })

  return (
    <AppShell
      title="아이디어 상세"
      description={`ID: ${loaderData.ideaId}`}
      actions={<Button variant="outline">상태 저장</Button>}
    >
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>요약</CardTitle>
            <CardDescription>핵심 문제와 가치를 정리합니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="space-y-4" method="post">
              <div className="grid gap-2">
                <Label htmlFor="title">제목</Label>
                <Input id="title" name="title" defaultValue={idea?.title ?? ""} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="summary">요약</Label>
                <Textarea
                  id="summary"
                  name="summary"
                  defaultValue={idea?.summary ?? ""}
                />
              </div>
              <Button type="submit" variant="outline">
                저장
              </Button>
            </form>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>상태</CardTitle>
            <CardDescription>아이디어 진행 단계를 관리합니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Badge variant="secondary">{idea?.status ?? "아이디어"}</Badge>
            <div className="text-sm text-muted-foreground">
              다음 검증 실행 시 최신 상태가 업데이트됩니다.
            </div>
            <Button variant="outline" size="sm">
              상태 변경
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Run 히스토리</CardTitle>
          <CardDescription>최근 점수 추세</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {runTrend.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              아직 실행된 검증이 없습니다.
            </div>
          ) : (
            <div className="space-y-4">
              <TrendChart data={runTrend} />
              {runTrend.map((run, index) => (
                <div key={run.date} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{run.date}</span>
                    <span className="font-medium">총점 {run.total}</span>
                  </div>
                  {index < runTrend.length - 1 ? <Separator /> : null}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border">
        <CardHeader>
          <CardTitle>다음 단계 체크리스트</CardTitle>
          <CardDescription>우선순위를 정리해 다음 액션을 준비합니다.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-muted-foreground">
          <div>• 고객 인터뷰 5명 이상 진행</div>
          <div>• 경쟁 솔루션 3개 이상 비교</div>
          <div>• 핵심 KPI 가설 수립</div>
        </CardContent>
      </Card>
    </AppShell>
  )
}
