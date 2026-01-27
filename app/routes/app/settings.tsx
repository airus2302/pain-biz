import { data } from "react-router"

import type { Route } from "./+types/settings"
import { AppShell } from "~/components/app-shell"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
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
    { title: "설정 | Validated Opportunity" },
    { name: "description", content: "프로필과 플랜 정보를 관리합니다." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from("profiles")
    .select("job_role, plan")
    .eq("user_id", userId)
    .maybeSingle()

  return data(
    {
      profile: {
        name: profile?.job_role ?? "",
        email: user?.email ?? "",
        plan: profile?.plan ?? "Free",
      },
    },
    { headers }
  )
}

export async function action({ request }: Route.ActionArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const formData = await request.formData()
  await supabase.from("profiles").upsert({
    user_id: userId,
    job_role: formData.get("name")?.toString() ?? null,
  })

  return data({ saved: true }, { headers })
}

export default function Settings({ loaderData }: Route.ComponentProps) {
  return (
    <AppShell
      title="설정"
      description="프로필과 플랜 정보를 관리하세요."
      actions={<Badge variant="secondary">{loaderData.profile.plan} 플랜</Badge>}
    >
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>프로필</CardTitle>
          <CardDescription>기본 정보를 업데이트합니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" method="post">
          <div className="grid gap-2">
            <Label htmlFor="name">이름</Label>
            <Input
              id="name"
              name="name"
              defaultValue={loaderData.profile.name}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" defaultValue={loaderData.profile.email} />
          </div>
            <Button className="w-full" type="submit">
              저장
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>플랜</CardTitle>
          <CardDescription>현재는 Free 플랜만 제공됩니다.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Pro 기능은 준비 중이며 출시 알림을 원하시면 프라이싱 페이지에서 신청할 수
          있습니다.
        </CardContent>
      </Card>
    </AppShell>
  )
}
