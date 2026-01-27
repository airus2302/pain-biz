import { useMemo } from "react"
import { data, redirect } from "react-router"

import type { Route } from "./+types/login"
import { SiteFooter } from "~/components/site-footer"
import { SiteHeader } from "~/components/site-header"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { getUserOptional } from "~/lib/auth.server"
import { createSupabaseBrowserClient } from "~/lib/supabase.browser"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "로그인 | Validated Opportunity" },
    { name: "description", content: "Google 계정으로 간편하게 시작하세요." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const { user, headers } = await getUserOptional(request)
  if (user) {
    throw redirect("/app/new", { headers })
  }

  return data(
    {
      env: {
        SUPABASE_URL: process.env.SUPABASE_URL ?? "",
        SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY ?? "",
        SUPABASE_AUTH_REDIRECT_URL:
          process.env.SUPABASE_AUTH_REDIRECT_URL ??
          "http://localhost:5173/auth/callback",
      },
    },
    { headers }
  )
}

export function action({}: Route.ActionArgs) {
  return { ok: true }
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const supabase = useMemo(() => {
    if (typeof window === "undefined") {
      return null
    }
    return createSupabaseBrowserClient(loaderData.env)
  }, [loaderData.env])
  const isConfigured = Boolean(
    loaderData.env.SUPABASE_URL && loaderData.env.SUPABASE_PUBLISHABLE_KEY
  )

  function handleLogin() {
    if (!supabase) {
      return
    }
    void supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: loaderData.env.SUPABASE_AUTH_REDIRECT_URL,
      },
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-col items-center px-6 py-16">
        <Card className="w-full max-w-md border border-border">
          <CardHeader>
            <CardTitle>로그인</CardTitle>
            <CardDescription>
              검증 실행과 백로그 저장을 위해 로그인하세요.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              className="w-full"
              onClick={handleLogin}
              type="button"
              disabled={!isConfigured}
            >
              Google로 계속하기
            </Button>
            {!isConfigured ? (
              <p className="text-xs text-destructive">
                Supabase 환경 변수가 설정되지 않았습니다.
              </p>
            ) : null}
            <p className="text-xs text-muted-foreground">
              로그인하면 서비스 약관과 개인정보 처리방침에 동의한 것으로
              간주합니다.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
