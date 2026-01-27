import type { Route } from "./+types/pricing"
import { SiteFooter } from "~/components/site-footer"
import { SiteHeader } from "~/components/site-header"
import { Badge } from "~/components/ui/badge"
import { buttonVariants } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "요금제 | Validated Opportunity" },
    {
      name: "description",
      content: "무료 플랜과 준비 중인 Pro 플랜을 비교해보세요.",
    },
  ]
}

export function loader({}: Route.LoaderArgs) {
  return {
    plans: [
      {
        name: "Free",
        price: "월 0원",
        description: "핵심 검증을 경험하기 위한 플랜",
        features: ["월 검증 N회", "축당 Evidence 3개", "백로그 비교"],
      },
      {
        name: "Pro",
        price: "준비 중",
        description: "팀 단위 검증과 확장 기능",
        features: [
          "고급 Evidence 소스",
          "팀 워크스페이스",
          "추세/리포트",
        ],
      },
    ],
  }
}

export function action({}: Route.ActionArgs) {
  return { ok: true }
}

export default function Pricing({ loaderData }: Route.ComponentProps) {
  const plans = loaderData.plans as Array<{
    name: string
    price: string
    description: string
    features: string[]
  }>

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12">
        <section className="space-y-4">
          <Badge variant="secondary">결제는 추후 도입</Badge>
          <h1 className="text-4xl">요금제</h1>
          <p className="text-lg text-muted-foreground">
            지금은 Free 플랜으로 모든 핵심 흐름을 경험할 수 있습니다.
          </p>
        </section>
        <section className="grid gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <Card key={plan.name} className="border border-border">
              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-2xl font-heading">{plan.price}</p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((feature) => (
                    <li key={feature}>• {feature}</li>
                  ))}
                </ul>
                {plan.name === "Free" ? (
                  <a className={buttonVariants()} href="/login">
                    무료로 시작하기
                  </a>
                ) : (
                  <a className={buttonVariants({ variant: "outline" })} href="/login">
                    출시 알림 받기
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </section>
        <Card className="border border-border">
          <CardHeader>
            <CardTitle>로드맵</CardTitle>
            <CardDescription>Pro 플랜에서 준비 중인 기능</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
            <div>• 경쟁사 분석 자동화</div>
            <div>• 팀 단위 공유/피드백</div>
            <div>• 결과 리포트 내보내기</div>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
