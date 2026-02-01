import { NavLink } from "react-router"

import { buttonVariants } from "~/components/ui/button"
import { cn } from "~/lib/utils"

const navItems = [
  { label: "프라이싱", href: "/pricing" },
  { label: "로그인", href: "/login" },
]

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <NavLink className="flex items-center gap-2 group" to="/">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-heading text-sm font-bold shadow-sm transition-transform group-hover:scale-105">
            VO
          </span>
          <div className="flex flex-col leading-none">
            <span className="hidden font-heading font-bold md:inline-block">
              Validated Opportunity
            </span>
            <span className="hidden text-[10px] text-muted-foreground md:inline-block">
              직장 불만 → 검증된 기회
            </span>
          </div>
        </NavLink>
        <div className="flex items-center gap-4 text-sm font-medium">
          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                className={({ isActive }) =>
                  cn(
                    "relative text-muted-foreground transition-colors hover:text-foreground",
                    isActive && "text-foreground"
                  )
                }
                to={item.href}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <NavLink
              className={buttonVariants({ size: "sm", variant: "default", className: "h-9 px-4 rounded-full" })}
              to="/app/new"
            >
              검증 시작
            </NavLink>
          </div>
        </div>
      </div>
    </header>
  )
}
