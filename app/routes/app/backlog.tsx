import { Link, data } from "react-router"

import type { Route } from "./+types/backlog"
import { AppShell } from "~/components/app-shell"
import { Badge } from "~/components/ui/badge"
import { Button, buttonVariants } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Separator } from "~/components/ui/separator"
import { requireUser } from "~/lib/auth.server"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "백로그 | Validated Opportunity" },
    { name: "description", content: "아이디어를 비교하고 우선순위를 정합니다." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const { data: ideas } = await supabase
    .from("ideas")
    .select("id, title, status")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  const items = await Promise.all(
    (ideas ?? []).map(async (idea) => {
      const { data: run } = await supabase
        .from("validation_runs")
        .select("scores")
        .eq("idea_id", idea.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      const scores = (run?.scores ?? {}) as Record<string, number>
      const total = Object.values(scores).reduce((sum, value) => sum + value, 0)
      const average = scores && Object.keys(scores).length
        ? Math.round(total / Object.keys(scores).length)
        : 0

      return {
        id: idea.id,
        title: idea.title,
        total: average,
        frequency: scores.frequency ?? 0,
        wtp: scores.wtp ?? 0,
        status: idea.status ?? "아이디어",
      }
    })
  )

  return data({ items }, { headers })
}

export function action({}: Route.ActionArgs) {
  return { ok: true }
}

export default function Backlog({ loaderData }: Route.ComponentProps) {
  const items = loaderData.items as Array<{
    id: string
    title: string
    total: number
    frequency: number
    wtp: number
    status: string
  }>
  const hasItems = items.length > 0

  return (
    <AppShell
      title="아이디어 백로그"
      description="점수와 상태를 기준으로 비교·정렬합니다."
      actions={<Button variant="outline">정렬 설정</Button>}
    >
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Top 3 추천</CardTitle>
          <CardDescription>가장 높은 총점 기준으로 자동 추천</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {hasItems ? (
            items.slice(0, 3).map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">총점 {item.total}</p>
                </div>
                <Badge variant="secondary">{item.status}</Badge>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              아직 저장된 아이디어가 없습니다. 검증 결과에서 백로그에 저장해보세요.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border border-border">
        <CardHeader>
          <CardTitle>아이디어 리스트</CardTitle>
          <CardDescription>필터와 정렬로 우선순위를 조정합니다.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasItems ? (
            items.map((item, index) => (
              <div key={item.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      총점 {item.total} · 빈도 {item.frequency} · 지불의사 {item.wtp}
                    </p>
                  </div>
                  <Link
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                    to={`/app/idea/${item.id}`}
                  >
                    상세 보기
                  </Link>
                </div>
                <div className="text-xs text-muted-foreground">상태: {item.status}</div>
                {index < items.length - 1 ? <Separator /> : null}
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              아직 백로그 항목이 없습니다.
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  )
}
