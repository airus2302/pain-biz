import { NavLink } from "react-router"
import { ListChecks, Settings, Sparkles } from "lucide-react"

import { cn } from "~/lib/utils"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"

const navItems = [
  { label: "새 검증", href: "/app/new", icon: Sparkles },
  { label: "백로그", href: "/app/backlog", icon: ListChecks },
  { label: "설정", href: "/app/settings", icon: Settings },
]

interface AppShellProps {
  title: string
  description?: string
  children: React.ReactNode
  actions?: React.ReactNode
}

export function AppShell({ title, description, actions, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="font-heading text-lg">Validated Opportunity</p>
            <p className="text-xs text-muted-foreground">근거 기반 창업 검증 워크플로우</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">Free 플랜</Badge>
            <form method="post" action="/logout">
              <Button size="sm" variant="outline" type="submit">
                로그아웃
              </Button>
            </form>
          </div>
        </div>
      </header>
      <div className="border-b border-border bg-muted/20">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3 text-xs text-muted-foreground">
          <span>Free 플랜 · 이번 달 사용량 제한 적용 중</span>
          <span>Pro 기능은 준비 중입니다.</span>
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-6 py-8 md:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border border-border bg-card p-4">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground",
                    isActive && "bg-muted text-foreground"
                  )
                }
                to={item.href}
              >
                <span className="flex items-center gap-2">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <section className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl">{title}</h1>
              {description ? (
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              ) : null}
            </div>
            {actions}
          </div>
          {children}
        </section>
      </div>
    </div>
  )
}
