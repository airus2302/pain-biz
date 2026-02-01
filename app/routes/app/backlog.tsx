import { ArrowRight, ArrowUpDown, Filter, PlusCircle, Search } from "lucide-react"
import { Link, data } from "react-router"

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "~/components/ui/select"
import { Separator } from "~/components/ui/separator"
import { requireUser } from "~/lib/auth.server"
import type { Route } from "./+types/backlog"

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
    // Default recent (already sorted by query mostly, but fine to keep)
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

  // Top items are highest priority
  const topItems = [...items].sort((a,b) => b.total - a.total).slice(0, 3);

  return (
    <AppShell
      title="아이디어 백로그"
      description="저장된 기회를 한눈에 비교하고 우선순위를 결정하세요."
      actions={
          <Link className={buttonVariants({size: "sm"})} to="/app/new">
              <PlusCircle className="w-4 h-4 mr-2" />
              새 아이디어 추가
          </Link>
      }
    >
      <div className="space-y-6">
        {/* Top Recommendation */}
        {hasItems && (
            <div className="grid gap-4 md:grid-cols-3">
                {topItems.map((item, i) => (
                    <Card key={item.id} className="border-primary/20 bg-primary/5 shadow-sm">
                        <CardHeader className="pb-2">
                           <div className="flex items-center justify-between mb-1">
                                <Badge variant="outline" className="bg-background text-primary border-primary/20">
                                    Top {i+1} Pick
                                </Badge>
                                <span className="text-2xl font-bold">{item.total}</span>
                           </div>
                           <CardTitle className="text-base line-clamp-1">{item.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                                <span>빈도 {item.frequency}</span>
                                <span>•</span>
                                <span>WTP {item.wtp}</span>
                            </div>
                            <Link className={buttonVariants({variant: "secondary", className: "w-full h-8 text-xs"})} to={`/app/idea/${item.id}`}>
                                상세 분석 보기
                            </Link>
                        </CardContent>
                    </Card>
                ))}
            </div>
        )}

      <Card className="border border-border shadow-sm">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/50 bg-muted/20 pb-4">
            <div>
                 <CardTitle className="text-lg">아이디어 리스트</CardTitle>
                 <CardDescription>총 {items.length}개의 아이디어가 관리되고 있습니다.</CardDescription>
            </div>
            
          <form className="flex flex-wrap gap-2" method="get">
            <div className="w-[140px]">
              <Select name="sort" defaultValue={sort}>
                <SelectTrigger className="h-9 bg-background">
                  <SelectValue placeholder="정렬" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">최근 업데이트</SelectItem>
                  <SelectItem value="score">총점 높은 순</SelectItem>
                  <SelectItem value="priority">우선순위 순</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-[140px]">
              <Select name="status" defaultValue={statusFilter}>
                <SelectTrigger className="h-9 bg-background">
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 상태</SelectItem>
                  <SelectItem value="아이디어">아이디어</SelectItem>
                  <SelectItem value="검증 중">검증 중</SelectItem>
                  <SelectItem value="우선 검증">우선 검증</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" variant="ghost" size="icon" className="h-9 w-9">
              <Search className="w-4 h-4" />
            </Button>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          {hasItems ? (
            <div className="divide-y divide-border/50">
                <div className="grid grid-cols-[1fr_80px_100px_100px] gap-4 px-6 py-3 text-xs font-medium text-muted-foreground bg-muted/5">
                    <div>아이디어</div>
                    <div className="text-center">총점</div>
                    <div className="text-center">상태</div>
                    <div className="text-right">액션</div>
                </div>
              {items.map((item) => (
               <div key={item.id} className="grid grid-cols-[1fr_80px_100px_100px] gap-4 items-center px-6 py-4 transition-colors hover:bg-muted/10">
                    <div className="min-w-0">
                        <Link to={`/app/idea/${item.id}`} className="font-medium hover:underline block truncate md:text-base mb-1">
                            {item.title}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                             <span className="hidden sm:inline-block">우선순위 {item.priorityScore}</span>
                             <span className="hidden sm:inline-block">•</span>
                             <span>Evidence {item.evidenceCount}개</span>
                        </div>
                    </div>
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center font-bold font-heading text-lg">
                            {item.total}
                        </div>
                    </div>
                    <div className="text-center">
                        <Badge variant="secondary" className="font-normal text-xs">{item.status}</Badge>
                    </div>
                    <div className="text-right">
                         <Link
                            className={buttonVariants({ variant: "ghost", size: "sm", className: "h-8 px-2" })}
                            to={`/app/idea/${item.id}`}
                        >
                            <span className="hidden sm:inline">상세</span>
                            <ArrowRight className="h-4 w-4 sm:ml-1" />
                        </Link>
                    </div>
               </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[300px] space-y-4 text-center p-8">
               <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Search className="h-6 w-6 text-muted-foreground" />
               </div>
               <div className="space-y-1">
                   <p className="font-medium text-lg">결과가 없습니다</p>
                    <p className="text-sm text-muted-foreground">조건에 맞는 아이디어가 없거나 아직 등록되지 않았습니다.</p>
               </div>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </AppShell>
  )
}
