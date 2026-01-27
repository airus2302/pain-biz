import { Link, data } from "react-router"

import type { Route } from "./+types/backlog"
import { AppShell } from "~/components/app-shell"
import { Badge } from "~/components/ui/badge"
import { Button, buttonVariants } from "~/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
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
  const url = new URL(request.url)
  const sort = url.searchParams.get("sort") ?? "recent"
  const statusFilter = url.searchParams.get("status") ?? "all"
  const { data: ideas } = await supabase
    .from("ideas")
    .select("id, title, status")
    .eq("user_id", userId)
    .order("created_at", { ascending: sort === "recent" ? false : true })

  const filteredIdeas = (ideas ?? []).filter((idea) => {
    if (statusFilter === "all") {
      return true
    }
    return (idea.status ?? "아이디어") === statusFilter
  })

  const items = await Promise.all(
    filteredIdeas.map(async (idea) => {
      const { data: run } = await supabase
    .from("validation_runs")
    .select("id, scores")
        .eq("idea_id", idea.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()

      const scores = (run?.scores ?? {}) as Record<string, number>
      const total = Object.values(scores).reduce((sum, value) => sum + value, 0)
      const average = scores && Object.keys(scores).length
        ? Math.round(total / Object.keys(scores).length)
        : 0
      const { count: evidenceCount } = await supabase
        .from("evidence")
        .select("id", { count: "exact", head: true })
        .eq("run_id", run?.id ?? "")
      const priorityScore = Math.round(
        (scores.frequency ?? 0) * 0.3 +
          (scores.market ?? 0) * 0.2 +
          (scores.wtp ?? 0) * 0.2 +
          (scores.solutions ?? 0) * 0.1 +
          (evidenceCount ?? 0) * 2
      )

      return {
        id: idea.id,
        title: idea.title,
        total: average,
        frequency: scores.frequency ?? 0,
        wtp: scores.wtp ?? 0,
        status: idea.status ?? "아이디어",
        evidenceCount: evidenceCount ?? 0,
        priorityScore,
      }
    })
  )

  const sortedItems = [...items].sort((a, b) => {
    if (sort === "score") {
      return b.total - a.total
    }
    if (sort === "priority") {
      return b.priorityScore - a.priorityScore
    }
    return 0
  })

  return data(
    {
      items: sortedItems,
      sort,
      statusFilter,
    },
    { headers }
  )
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
    evidenceCount: number
    priorityScore: number
  }>
  const hasItems = items.length > 0
  const sort = loaderData.sort as string
  const statusFilter = loaderData.statusFilter as string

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
          <form className="flex flex-wrap gap-3" method="get">
            <div className="w-full max-w-[180px]">
              <Select name="sort" defaultValue={sort}>
                <SelectTrigger>
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">최근 업데이트</SelectItem>
                  <SelectItem value="score">총점 높은 순</SelectItem>
                  <SelectItem value="priority">우선순위 점수</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full max-w-[180px]">
              <Select name="status" defaultValue={statusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="아이디어">아이디어</SelectItem>
                  <SelectItem value="검증 중">검증 중</SelectItem>
                  <SelectItem value="우선 검증">우선 검증</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" variant="outline" size="sm">
              적용
            </Button>
          </form>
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
              <div className="text-xs text-muted-foreground">
                상태: {item.status} · 우선순위 {item.priorityScore} · Evidence {item.evidenceCount}
              </div>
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
