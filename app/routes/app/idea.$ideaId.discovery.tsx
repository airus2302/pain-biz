import { data } from "react-router"

import type { Route } from "./+types/idea.$ideaId.discovery"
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
    { title: "디스커버리 | Validated Opportunity" },
    { name: "description", content: "고객 디스커버리 기능은 준비 중입니다." },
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

export default function Discovery({ loaderData }: Route.ComponentProps) {
  return (
    <AppShell
      title="디스커버리"
      description={`아이디어 ${loaderData.title || loaderData.ideaId}의 고객 탐색 단계입니다.`}
      actions={<Badge variant="secondary">준비 중</Badge>}
    >
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>Pro 기능 준비 중</CardTitle>
          <CardDescription>인터뷰 질문과 리서치 플로우를 제공합니다.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          현재는 체크리스트를 활용해 수동으로 디스커버리를 진행하세요.
        </CardContent>
      </Card>
    </AppShell>
  )
}
