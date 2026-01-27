import { useMemo, useState } from "react"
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
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [authMessage, setAuthMessage] = useState<string | null>(null)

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

  async function handleEmailLogin() {
    if (!supabase) {
      return
    }
    setAuthMessage(null)
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      setAuthMessage("이메일 또는 비밀번호를 확인해주세요.")
      return
    }
    window.location.href = "/app/new"
  }

  async function handleEmailSignup() {
    if (!supabase) {
      return
    }
    setAuthMessage(null)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setAuthMessage("회원가입에 실패했습니다. 다시 시도해주세요.")
      return
    }
    setAuthMessage("가입 완료! 이메일 인증 후 로그인해주세요.")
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
            <div className="space-y-3">
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="email">
                  이메일
                </label>
                <input
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="example@company.com"
                  type="email"
                  value={email}
                />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium" htmlFor="password">
                  비밀번호
                </label>
                <input
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  id="password"
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="8자 이상"
                  type="password"
                  value={password}
                />
              </div>
              <div className="grid gap-2">
                <Button
                  className="w-full"
                  disabled={!isConfigured}
                  onClick={handleEmailLogin}
                  type="button"
                >
                  이메일로 로그인
                </Button>
                <Button
                  className="w-full"
                  disabled={!isConfigured}
                  onClick={handleEmailSignup}
                  type="button"
                  variant="outline"
                >
                  이메일로 가입하기
                </Button>
              </div>
              {authMessage ? (
                <p className="text-xs text-muted-foreground">{authMessage}</p>
              ) : null}
            </div>
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">또는</span>
              <span className="h-px flex-1 bg-border" />
            </div>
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
