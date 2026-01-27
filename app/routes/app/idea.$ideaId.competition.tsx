import { data } from "react-router"

import type { Route } from "./+types/idea.$ideaId.competition"
import { AppShell } from "~/components/app-shell"
import { Badge } from "~/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { requireUser } from "~/lib/auth.server"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "경쟁사 분석 | Validated Opportunity" },
    { name: "description", content: "경쟁사 분석은 준비 중입니다." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const { data: idea } = await supabase
    .from("ideas")
    .select("title")
    .eq("id", params.ideaId ?? "")
    .eq("user_id", userId)
    .maybeSingle()

  return data({ ideaId: params.ideaId, title: idea?.title ?? "" }, { headers })
}

export function action({}: Route.ActionArgs) {
  return { ok: true }
}

export default function Competition({ loaderData }: Route.ComponentProps) {
  return (
    <AppShell
      title="경쟁사 분석"
      description={`아이디어 ${loaderData.title || loaderData.ideaId}의 경쟁 환경을 정리합니다.`}
      actions={<Badge variant="secondary">준비 중</Badge>}
    >
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Pro 기능 준비 중</CardTitle>
          <CardDescription>경쟁사 자동 수집과 비교 리포트를 제공합니다.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          출시 전까지는 수동으로 경쟁사를 정리하고 백로그에 기록하세요.
        </CardContent>
      </Card>
    </AppShell>
  )
}
