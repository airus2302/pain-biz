import { CheckCircle2 } from "lucide-react"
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
import type { Route } from "./+types/pricing"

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
        price: "0원",
        period: "/월",
        description: "MVP 검증을 시작하는 개인을 위한 플랜",
        features: ["월 검증 20회", "축당 Evidence 3개", "백로그 무제한 비교", "기본 리포트 제공"],
        active: true,
      },
      {
        name: "Pro",
        price: "준비 중",
        period: "",
        description: "팀 단위 협업과 심층 분석을 위한 플랜",
        features: [
          "무제한 검증 실행",
          "Premium 고급 Evidence 소스",
          "팀 워크스페이스 공유",
          "검증 결과 리포트 Export",
          "경쟁사 추적 자동화"
        ],
        active: false,
      },
    ],
  }
}

export function action({}: Route.ActionArgs) {
  return { ok: true }
}

export default function Pricing({ loaderData }: Route.ComponentProps) {
  const plans = loaderData.plans

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <SiteHeader />
      <main className="flex-1">
         <div className="absolute inset-x-0 top-0 -z-10 h-[500px] w-full bg-gradient-to-b from-primary/5 to-transparent opacity-50 pointer-events-none" />
         
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-12 px-6 py-20">
          <section className="text-center space-y-4 max-w-2xl">
            <Badge variant="secondary" className="px-3 py-1 rounded-full">Coming Soon: Pro Plan</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              검증의 가치를 합리적으로.
            </h1>
            <p className="text-lg text-muted-foreground">
              지금은 Free 플랜으로 시작하세요. 핵심 기능은 모두 무료입니다.
            </p>
          </section>

          <section className="grid w-full gap-8 md:grid-cols-2 max-w-4xl">
            {plans.map((plan) => (
              <Card 
                key={plan.name} 
                className={`relative flex flex-col border transition-all hover:shadow-lg ${
                    plan.active 
                    ? "border-primary/50 bg-background/60 shadow-md ring-1 ring-primary/20" 
                    : "border-border bg-muted/20 opacity-80"
                }`}
              >
                  {plan.active && (
                       <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full shadow-sm">
                           Most Popular
                       </div>
                  )}
                <CardHeader>
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  <CardDescription className="h-10">{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold font-heading">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  
                  <ul className="space-y-3 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className={`h-4 w-4 mt-0.5 ${plan.active ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.active ? (
                    <a className={buttonVariants({ className: "w-full h-11 rounded-xl text-base" })} href="/login">
                      무료로 시작하기
                    </a>
                  ) : (
                    <a className={buttonVariants({ variant: "outline", className: "w-full h-11 rounded-xl bg-transparent" })} href="/login">
                      출시 알림 신청
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
