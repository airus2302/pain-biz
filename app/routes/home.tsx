import { ShieldCheck, Sparkles, TrendingUp } from "lucide-react";

import { SiteFooter } from "~/components/site-footer";
import { SiteHeader } from "~/components/site-header";
import { Badge } from "~/components/ui/badge";
import { Button, buttonVariants } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Validated Opportunity | 직장 불만 검증" },
    {
      name: "description",
      content:
        "직장인의 불만을 근거 기반 점수로 전환하고, 실행 가능한 창업 기회로 정리하세요.",
    },
  ];
}

export function loader({}: Route.LoaderArgs) {
  return {
    highlights: [
      {
        title: "빈도·대체재·시장·지불의사",
        description: "4축 점수와 등급으로 기회를 빠르게 판단하고 결정하세요.",
      },
      {
        title: "Evidence 중심",
        description: "모호한 추측 대신 출처 링크와 스니펫으로 신뢰를 확보합니다.",
      },
      {
        title: "백로그 비교",
        description: "여러 아이디어를 한곳에 모아 비교하고 우선순위를 정합니다.",
      },
    ],
  };
}

export function action({}: Route.ActionArgs) {
  return { ok: true };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const highlights = loaderData.highlights as Array<{
    title: string;
    description: string;
  }>;
  const icons = [TrendingUp, ShieldCheck, Sparkles];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <SiteHeader />
      <main className="flex-1 flex flex-col items-center">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-gray-950 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] opacity-50 pointer-events-none" />

        <div className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-6 py-24">
          {/* Hero Section */}
          <section className="grid items-center gap-16 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-8">
              <Badge
                variant="outline"
                className="px-3 py-1 text-sm border-primary/20 bg-primary/5 text-primary rounded-full"
              >
                Beta · MVP 진행 중
              </Badge>
              <h1 className="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl text-balance">
                직장인의 불만을 <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                  검증된 창업 기회
                </span>
                로 전환하세요.
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl leading-relaxed max-w-xl text-balance">
                막연한 아이디어는 이제 그만. Frequency, Solutions, Market, WTP 4가지 축으로 점수화하고 실행 여부를 결정하세요.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  className={buttonVariants({ size: "lg", className: "h-12 px-8 text-base rounded-full shadow-lg hover:shadow-primary/25 transition-all" })}
                  href="/login"
                >
                  무료로 시작하기
                </a>
                <a
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className: "h-12 px-8 text-base rounded-full border-border/60 hover:bg-muted/50 transition-all",
                  })}
                  href="/pricing"
                >
                  플랜 보기
                </a>
              </div>
            </div>

            {/* Visual Element / Sample Card */}
            <div className="relative isolate">
                <div className="absolute top-1/2 left-1/2 -z-10 w-[120%] h-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-primary/10 to-accent/10 blur-3xl" />
              <Card className="relative overflow-hidden border-border/50 bg-background/60 backdrop-blur-xl shadow-2xl ring-1 ring-white/20 dark:ring-white/5">
                <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-accent" />
                      검증 결과 예시
                    </CardTitle>
                    <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-400/20 border border-red-500/50" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/20 border border-yellow-500/50" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400/20 border border-green-500/50" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="flex items-center justify-between p-5 rounded-2xl bg-secondary/30 border border-white/50 dark:border-white/5 shadow-inner">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Total Score</p>
                      <p className="text-5xl font-heading font-bold tracking-tighter text-foreground">78<span className="text-xl text-muted-foreground font-normal ml-1">/100</span></p>
                    </div>
                    <div className="flex flex-col items-end">
                         <Badge variant="outline" className="text-lg font-bold px-4 py-1.5 bg-background border-primary/20 text-primary shadow-sm rounded-lg">
                            Grade B
                        </Badge>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    {[
                      { label: "Frequency (빈도)", score: 82, color: "text-emerald-600 dark:text-emerald-400", bar: "bg-emerald-500" },
                      { label: "Solutions (대체재)", score: 61, color: "text-amber-600 dark:text-amber-400", bar: "bg-amber-500" },
                      { label: "Market (시장)", score: 75, color: "text-blue-600 dark:text-blue-400", bar: "bg-blue-500" },
                      { label: "WTP (지불의사)", score: 68, color: "text-purple-600 dark:text-purple-400", bar: "bg-purple-500" },
                    ].map((item) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground font-medium">{item.label}</span>
                            <span className={`font-bold font-heading ${item.color}`}>{item.score}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary/50 overflow-hidden">
                            <div className={`h-full rounded-full ${item.bar}`} style={{ width: `${item.score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button className="w-full font-semibold rounded-xl h-11" variant="default">
                    백로그에 저장하기
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Features */}
          <section className="grid gap-8 md:grid-cols-3">
            {highlights.map((item, index) => {
              const Icon = icons[index] ?? Sparkles;
              return (
                <div
                  key={item.title}
                  className="group relative rounded-2xl border border-border/50 bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </section>

          {/* Process Step */}
          <section className="rounded-3xl bg-muted/30 border border-border/50 p-8 md:p-12">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
                <div className="space-y-6">
                    <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                        데이터 기반의 <br/> 의사결정 프로세스
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        감에 의존하지 마세요. 구체적인 데이터를 수집하고 분석하여 성공 확률을 높입니다.
                    </p>
                    <ul className="space-y-4">
                        {[
                            { title: "Pain Point 입력", desc: "해결하려는 문제를 구체적으로 정의합니다." },
                            { title: "Evidence 수집", desc: "검색과 데이터를 통해 객관적 근거를 모읍니다." },
                            { title: "점수 산출 & 백로그", desc: "우선순위를 정하고 실행 계획을 세웁니다." }
                        ].map((step, i) => (
                            <li key={i} className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 bg-background text-primary font-bold text-sm">
                                        {i + 1}
                                    </div>
                                    {i < 2 && <div className="h-full w-px bg-border/60 my-1" />}
                                </div>
                                <div className="pb-6 last:pb-0">
                                    <p className="font-semibold">{step.title}</p>
                                    <p className="text-sm text-muted-foreground mt-1">{step.desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="relative rounded-2xl border border-border/50 bg-background shadow-xl p-8 flex flex-col items-center text-center space-y-4">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white mb-2">
                       <ShieldCheck className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-bold">지금 바로 검증하세요</h3>
                    <p className="text-muted-foreground max-w-xs mx-auto">
                        Free 플랜으로 월 20회 무료 검증이 가능합니다. 카드 등록 없이 바로 시작하세요.
                    </p>
                    <a className={buttonVariants({ size: "lg", className: "w-full max-w-sm rounded-xl mt-4" })} href="/login">
                        Google로 시작하기
                    </a>
                    <p className="text-xs text-muted-foreground mt-2">
                        언제든 플랜을 업그레이드할 수 있습니다.
                    </p>
                </div>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
