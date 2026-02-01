import { Loader2 } from "lucide-react"
import { useMemo, useState } from "react"
import { data, redirect } from "react-router"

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
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import { getUserOptional } from "~/lib/auth.server"
import { createSupabaseBrowserClient } from "~/lib/supabase.browser"
import type { Route } from "./+types/login"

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
  const [isLoading, setIsLoading] = useState(false)

  function handleLogin() {
    if (!supabase) return
    setIsLoading(true)
    void supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: loaderData.env.SUPABASE_AUTH_REDIRECT_URL,
      },
    })
  }

  async function handleEmailLogin() {
    if (!supabase) return
    setIsLoading(true)
    setAuthMessage(null)
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      setAuthMessage("이메일 또는 비밀번호를 확인해주세요.")
      setIsLoading(false)
      return
    }
    window.location.href = "/app/new"
  }

  async function handleEmailSignup() {
    if (!supabase) return
    setIsLoading(true)
    setAuthMessage(null)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setAuthMessage("회원가입에 실패했습니다. 다시 시도해주세요.")
      setIsLoading(false)
      return
    }
    setAuthMessage("가입 완료! 이메일 인증 후 로그인해주세요.")
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center p-6 relative">
          <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-gray-950 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] opacity-50 pointer-events-none" />
        
        <Card className="w-full max-w-md border border-border/60 shadow-xl bg-background/80 backdrop-blur-md">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold">환영합니다</CardTitle>
            <CardDescription>
              검증 실행과 백로그 저장을 위해 로그인하세요.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              className="w-full h-11 text-base font-medium relative"
              onClick={handleLogin}
              type="button"
              disabled={!isConfigured || isLoading}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
              )}
              Google로 계속하기
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with email</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid gap-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  name="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  value={email}
                  className="h-10"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">비밀번호</Label>
                <Input
                  id="password"
                  name="password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="********"
                  type="password"
                  value={password}
                   className="h-10"
                />
              </div>
              <div className="grid gap-2 grid-cols-2">
                 <Button
                  variant="outline"
                  disabled={!isConfigured || isLoading}
                  onClick={handleEmailSignup}
                  type="button"
                >
                  가입하기
                </Button>
                <Button
                  disabled={!isConfigured || isLoading}
                  onClick={handleEmailLogin}
                  type="button"
                  variant="secondary"
                >
                  로그인
                </Button>
              </div>
              {authMessage ? (
                <p className="text-center text-sm text-destructive">{authMessage}</p>
              ) : null}
            </div>

            {!isConfigured ? (
              <p className="text-center text-xs text-destructive mt-4">
                Supabase 환경 변수가 설정되지 않았습니다.
              </p>
            ) : null}
            <p className="text-center text-xs text-muted-foreground mt-2">
              로그인하면 <span className="underline cursor-pointer">서비스 약관</span> 및 <span className="underline cursor-pointer">개인정보 처리방침</span>에 동의하게 됩니다.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  )
}
