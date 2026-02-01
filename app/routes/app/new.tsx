import { Loader2 } from "lucide-react"
import { data, redirect, useNavigation } from "react-router"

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
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import { Textarea } from "~/components/ui/textarea"
import { requireUser } from "~/lib/auth.server"
import type { Route } from "./+types/new"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "새 검증 | Validated Opportunity" },
    { name: "description", content: "직장 불만을 입력하고 검증을 시작하세요." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const now = new Date()
  const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`
  const { data: usage } = await supabase
    .from("usage_counters")
    .select("runs_count")
    .eq("user_id", userId)
    .eq("yyyymm", yyyymm)
    .maybeSingle()

  const maxRuns = 20
  const runsCount = usage?.runs_count ?? 0
  const runsLeft = Math.max(maxRuns - runsCount, 0)

  return data({ runsLeft }, { headers })
}

export async function action({ request }: Route.ActionArgs) {
  const { userId, headers, supabase } = await requireUser(request)
  const formData = await request.formData()
  const rawText = formData.get("pain")?.toString() ?? ""

  if (!rawText.trim()) {
    return data({ error: "불만 내용을 입력해주세요." }, { headers })
  }

  const serviceRoleKey = process.env.SERVICE_ROLE_KEY
  if (!serviceRoleKey) {
    return data({ error: "서버 환경변수가 설정되지 않았습니다." }, { headers })
  }

  const now = new Date()
  const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`
  const { data: usage } = await supabase
    .from("usage_counters")
    .select("runs_count")
    .eq("user_id", userId)
    .eq("yyyymm", yyyymm)
    .maybeSingle()

  const maxRuns = 20
  const runsCount = usage?.runs_count ?? 0
  if (runsCount >= maxRuns) {
    return data({ error: "이번 달 무료 검증 횟수를 모두 사용했습니다." }, { headers })
  }

  const { data: functionResult, error: functionError } = await supabase.functions.invoke(
    "validate-painpoint",
    {
      body: {
        raw_text: rawText,
        profile_context: {
          frequency: formData.get("frequency")?.toString() ?? null,
          workaround: formData.get("workaround")?.toString() ?? null,
          impact: formData.get("impact")?.toString() ?? null,
          payer: formData.get("payer")?.toString() ?? null,
        },
      },
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        "x-user-id": userId,
      },
    }
  )

  if (functionError) {
    const errorBody = await functionError.context?.text()
    console.error("validate-painpoint failed", functionError, errorBody)
    return data(
      {
        error: `검증 실행에 실패했습니다. (${functionError.message}) ${errorBody ?? ""}`,
      },
      { headers }
    )
  }

  const runId = functionResult?.runId as string | undefined
  if (!runId) {
    return data({ error: "검증 결과를 찾을 수 없습니다." }, { headers })
  }

  const nextCount = runsCount + 1
  await supabase.from("usage_counters").upsert(
    {
      user_id: userId,
      yyyymm,
      runs_count: nextCount,
    },
    { onConflict: "user_id,yyyymm" }
  )

  throw redirect(`/app/results/${runId}`, { headers })
}

export default function NewValidation({ loaderData, actionData }: Route.ComponentProps) {
  const errorMessage = actionData?.error as string | undefined
  const isLimitReached = loaderData.runsLeft <= 0
  const navigation = useNavigation()
  const isSubmitting = navigation.state === "submitting"

  return (
    <AppShell
      title="불만 입력"
      description="새로운 기회를 발견하기 위해 현재 겪고 있는 문제를 입력해주세요. (Pain Point)"
      actions={<Badge variant="secondary" className="text-sm px-3 py-1">남은 검증 {loaderData.runsLeft}회</Badge>}
    >
      <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border border-border/60 shadow-md">
        <CardHeader>
          <CardTitle>어떤 문제가 있나요?</CardTitle>
          <CardDescription>
            구체적인 상황과 감정을 포함할수록 더 정확한 분석이 가능합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" method="post">
            <div className="space-y-2">
              <Label htmlFor="pain" className="text-base font-semibold">핵심 불만 (Core Problem)</Label>
              <Textarea
                id="pain"
                name="pain"
                placeholder="예: 회의 일정 조율이 너무 느리고 매번 확인이 필요해서 업무 흐름이 깨져요."
                className="min-h-[120px] resize-none text-base p-4 leading-relaxed"
                autoFocus
              />
            </div>
            
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-dashed border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground font-medium">추가 정보 (선택)</span>
                </div>
            </div>

            <div className="grid gap-5 text-sm">
                <div className="grid gap-2">
                <Label htmlFor="frequency">얼마나 자주 발생하나요?</Label>
                <Input
                    id="frequency"
                    name="frequency"
                    placeholder="예: 매주 3회 이상, 팀원 전체가 겪음"
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="workaround">지금은 어떻게 해결하나요?</Label>
                <Input
                    id="workaround"
                    name="workaround"
                    placeholder="예: 엑셀로 수동 관리, 카톡으로 일일이 확인"
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="impact">손실되는 비용이나 리스크는?</Label>
                <Input
                    id="impact"
                    name="impact"
                    placeholder="예: 주당 5시간 낭비, 실수 발생 시 100만원 손해"
                />
                </div>
                <div className="grid gap-2">
                <Label htmlFor="payer">결제 가능 주체</Label>
                <Input
                    id="payer"
                    name="payer"
                    placeholder="예: 팀장님 법인카드 승인 가능"
                />
                </div>
            </div>

            {isLimitReached ? (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive font-medium">
                이번 달 무료 검증 횟수를 모두 사용했습니다. 다음 달에 다시 이용해주세요.
              </div>
            ) : null}
            
            {errorMessage ? (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive font-medium">{errorMessage}</div>
            ) : null}
            
            <Button className="w-full h-12 text-base font-semibold shadow-md" type="submit" disabled={isLimitReached || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  검증 리포트 생성 중...
                </>
              ) : (
                "검증 실행하기"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <div className="hidden lg:block space-y-6">
         <Card className="bg-muted/10 border-dashed border-2 border-muted border-none shadow-none">
            <CardHeader>
                <CardTitle className="text-lg">좋은 입력 예시</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">
                    <p className="font-semibold text-foreground mb-1">Bad</p>
                    "회의가 너무 많아요."
                </div>
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-sm text-foreground">
                    <p className="font-semibold text-primary mb-1">Good</p>
                    "개발팀과 기획팀 간의 스펙 변경 소통이 슬랙으로만 이루어져서, 히스토리가 남지 않고 나중에 딴소리하는 경우가 주 2회 이상 발생해요. 재작업 비용이 큽니다."
                </div>
            </CardContent>
         </Card>
          <Card className="bg-muted/10 border-none shadow-none">
            <CardHeader>
                <CardTitle className="text-lg">평가 기준</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               <ul className="space-y-3 text-sm text-muted-foreground list-disc pl-4">
                  <li><span className="font-medium text-foreground">Frequency:</span> 얼마나 자주, 넓게 발생하는가?</li>
                  <li><span className="font-medium text-foreground">Solutions:</span> 이미 강력한 해결책이 있는가?</li>
                  <li><span className="font-medium text-foreground">WTP:</span> 돈을 낼 만큼 고통스러운가?</li>
               </ul>
            </CardContent>
         </Card>
      </div>
      </div>
    </AppShell>
  )
}
