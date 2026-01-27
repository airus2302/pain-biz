import { ShieldCheck, Sparkles, TrendingUp } from "lucide-react";

import type { Route } from "./+types/home";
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
        description: "4축 점수와 등급으로 기회를 빠르게 판단합니다.",
      },
      {
        title: "Evidence 중심",
        description: "출처 링크와 스니펫으로 신뢰를 확보합니다.",
      },
      {
        title: "백로그 비교",
        description: "여러 아이디어를 비교·정렬하며 우선순위를 정합니다.",
      },
    ],
  };
}

export function action({}: Route.ActionArgs) {
  return { ok: true };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const highlights = loaderData.highlights as Array<{
    title: string
    description: string
  }>
  const icons = [TrendingUp, ShieldCheck, Sparkles]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-12">
        <section className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <Badge variant="secondary">MVP 진행 중</Badge>
            <h1 className="text-4xl leading-tight md:text-5xl">
              직장인의 불만을
              <br />
              검증된 창업 기회로 전환하세요.
            </h1>
            <p className="text-lg text-muted-foreground">
              Frequency, Existing Solutions, Market Size, WTP를 근거 기반으로
              점수화하고 아이디어 백로그로 저장합니다.
            </p>
            <div className="flex flex-wrap gap-3">
              <a className={buttonVariants({ size: "lg" })} href="/login">
                무료로 시작하기
              </a>
              <a
                className={buttonVariants({ variant: "outline", size: "lg" })}
                href="/pricing"
              >
                플랜 비교 보기
              </a>
            </div>
          </div>
          <Card className="border border-border">
            <CardHeader>
              <CardTitle className="text-lg">샘플 결과</CardTitle>
              <CardDescription>
                근거 기반 점수와 등급으로 즉시 판단합니다.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">총점</p>
                  <p className="text-3xl font-heading">78</p>
                </div>
                <Badge variant="secondary" className="text-base">
                  B
                </Badge>
              </div>
              <div className="grid gap-3">
                {[
                  { label: "빈도", score: 82 },
                  { label: "대체재", score: 61 },
                  { label: "시장", score: 75 },
                  { label: "지불의사", score: 68 },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span className="text-sm font-medium">{item.score}</span>
                  </div>
                ))}
              </div>
              <Button className="w-full" variant="secondary">
                백로그에 저장
              </Button>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {highlights.map((item, index) => {
            const Icon = icons[index] ?? Sparkles

            return (
            <Card key={item.title} className="border border-border">
              <CardHeader>
                <CardTitle>
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-primary" />
                    {item.title}
                  </span>
                </CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
            )
          })}
        </section>

        <section className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <Card className="border border-border">
            <CardHeader>
              <CardTitle>검증 흐름</CardTitle>
              <CardDescription>
                불만 입력 → 근거 수집 → 점수 산출 → 백로그 관리
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                <div>
                  <p className="font-medium text-foreground">Pain Point 입력</p>
                  <p>가이드 질문으로 맥락과 심각도를 명확히 합니다.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-accent" />
                <div>
                  <p className="font-medium text-foreground">Evidence 수집</p>
                  <p>대체재·빈도·시장·지불의사에 대한 링크와 스니펫.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 rounded-full bg-emerald-500" />
                <div>
                  <p className="font-medium text-foreground">백로그 저장</p>
                  <p>다른 아이디어와 비교하고 우선순위를 설정합니다.</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardHeader>
              <CardTitle>지금 준비된 것</CardTitle>
              <CardDescription>Free 플랜에서도 핵심 검증을 제공합니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <ul className="space-y-2">
                <li>월 N회 검증 실행</li>
                <li>축당 3개 근거 제공</li>
                <li>백로그 비교/정렬</li>
              </ul>
              <a className={buttonVariants({ variant: "outline" })} href="/login">
                Google로 로그인
              </a>
            </CardContent>
          </Card>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
