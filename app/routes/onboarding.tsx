import { Check } from "lucide-react"
import { data } from "react-router"

import { SiteHeader } from "~/components/site-header"
import { Button } from "~/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import { Textarea } from "~/components/ui/textarea"
import { requireUser } from "~/lib/auth.server"
import type { Route } from "./+types/onboarding"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "온보딩 | Validated Opportunity" },
    { name: "description", content: "검증 정확도를 높이기 위한 기본 정보를 입력하세요." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const { data: profile } = await supabase
    .from("profiles")
    .select("job_role, industry, team_size, region, tools")
    .eq("user_id", userId)
    .maybeSingle()

  return data({ profile }, { headers })
}

export async function action({ request }: Route.ActionArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const formData = await request.formData()
  const tools = formData
    .get("tools")
    ?.toString()
    .split(",")
    .map((tool) => tool.trim())
    .filter(Boolean)

  await supabase.from("profiles").upsert({
    user_id: userId,
    job_role: formData.get("jobRole")?.toString() ?? null,
    industry: formData.get("industry")?.toString() ?? null,
    team_size: formData.get("teamSize")?.toString() ?? null,
    region: formData.get("region")?.toString() ?? null,
    tools: tools && tools.length ? tools : null,
  })

  return data({ saved: true }, { headers })
}

export default function Onboarding({ loaderData }: Route.ComponentProps) {
  const profile = loaderData.profile as {
    job_role: string | null
    industry: string | null
    team_size: string | null
    region: string | null
    tools: string[] | null
  } | null

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-6 bg-muted/20">
        <div className="w-full max-w-2xl space-y-8">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">기본 정보 설정</h1>
                <p className="text-muted-foreground">
                    직무와 환경 정보를 입력하면 더 현실적인 점수를 산출할 수 있습니다.
                </p>
            </div>
            
            <Card className="border border-border shadow-lg">
            <CardHeader>
                <CardTitle>프로필 정보</CardTitle>
                <CardDescription>언제든 설정에서 수정할 수 있습니다.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="grid gap-6" method="post">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="grid gap-2">
                        <Label htmlFor="job-role">직무</Label>
                        <Input
                            id="job-role"
                            name="jobRole"
                            defaultValue={profile?.job_role ?? ""}
                            placeholder="예: 프로덕트 매니저"
                            className="bg-background/50"
                        />
                        </div>
                        <div className="grid gap-2">
                        <Label htmlFor="industry">산업</Label>
                        <Input
                            id="industry"
                            name="industry"
                            defaultValue={profile?.industry ?? ""}
                            placeholder="예: 헬스케어, SaaS"
                            className="bg-background/50"
                        />
                        </div>
                    </div>
                
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="team-size">팀 규모</Label>
                            <Input
                                id="team-size"
                                name="teamSize"
                                defaultValue={profile?.team_size ?? ""}
                                placeholder="예: 10-50명"
                                className="bg-background/50"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="region">지역</Label>
                            <Input
                                id="region"
                                name="region"
                                defaultValue={profile?.region ?? ""}
                                placeholder="예: 서울, 부산"
                                className="bg-background/50"
                            />
                        </div>
                    </div>
                
                    <div className="grid gap-2">
                        <Label htmlFor="tools">주요 업무 툴 (콤마로 구분)</Label>
                        <Textarea
                            id="tools"
                            name="tools"
                            defaultValue={profile?.tools?.join(", ") ?? ""}
                            placeholder="예: Notion, Jira, Slack, Figma"
                            className="bg-background/50 resize-none"
                            rows={3}
                        />
                    </div>
                    
                    <div className="pt-4">
                        <Button className="w-full h-11 text-base font-semibold" type="submit">
                            저장하고 시작하기
                        </Button>
                    </div>
                </form>
            </CardContent>
            </Card>
        </div>
      </main>
    </div>
  )
}
