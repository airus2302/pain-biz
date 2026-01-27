import { NavLink } from "react-router"

import { cn } from "~/lib/utils"
import { buttonVariants } from "~/components/ui/button"

const navItems = [
  { label: "프라이싱", href: "/pricing" },
  { label: "로그인", href: "/login" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <NavLink className="flex items-center gap-3" to="/">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-heading text-base">
            VO
          </span>
          <div>
            <p className="font-heading text-base">Validated Opportunity</p>
            <p className="text-xs text-muted-foreground">직장 불만 → 창업 기회</p>
          </div>
        </NavLink>
        <div className="flex items-center gap-4 text-sm">
          <nav className="hidden items-center gap-3 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-3 py-1.5 text-sm text-muted-foreground transition hover:text-foreground",
                    isActive && "text-foreground"
                  )
                }
                to={item.href}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <NavLink className={buttonVariants({ size: "sm" })} to="/app/new">
            검증 시작
          </NavLink>
        </div>
      </div>
    </header>
  )
}
