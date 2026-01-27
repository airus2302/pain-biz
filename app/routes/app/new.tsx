import { data, redirect } from "react-router"

import type { Route } from "./+types/new"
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
import { requireUser } from "~/lib/auth.server"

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

  return (
    <AppShell
      title="불만 입력"
      description="가이드 질문을 참고해 구체적인 맥락을 입력하세요."
      actions={<Badge variant="secondary">남은 검증 {loaderData.runsLeft}회</Badge>}
    >
      <Card className="border border-border">
        <CardHeader>
          <CardTitle>직장 불만</CardTitle>
          <CardDescription>
            구체적인 상황과 현재 대안을 함께 적을수록 점수의 설명력이 높아집니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" method="post">
            <div className="grid gap-2">
              <Label htmlFor="pain">불만 요약</Label>
              <Textarea
                id="pain"
                name="pain"
                placeholder="예: 회의 일정 조율이 너무 느리고 매번 확인이 필요해요."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="frequency">발생 빈도</Label>
              <Input
                id="frequency"
                name="frequency"
                placeholder="예: 매주 3회 이상"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="workaround">현재 대안/임시방편</Label>
              <Input
                id="workaround"
                name="workaround"
                placeholder="예: 캘린더를 수동으로 공유"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="impact">시간/비용/리스크</Label>
              <Input
                id="impact"
                name="impact"
                placeholder="예: 회의 준비 시간이 2배로 증가"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="payer">결제 주체</Label>
              <Input
                id="payer"
                name="payer"
                placeholder="예: 팀/회사 결제 가능"
              />
            </div>
            {isLimitReached ? (
              <p className="text-sm text-destructive">
                이번 달 무료 검증 횟수를 모두 사용했습니다.
              </p>
            ) : null}
            {errorMessage ? (
              <p className="text-sm text-destructive">{errorMessage}</p>
            ) : null}
            <Button className="w-full" type="submit" disabled={isLimitReached}>
              검증 실행
            </Button>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  )
}
