import { ListChecks, LogOut, Menu, Settings, Sparkles, X } from "lucide-react"
import { useState } from "react"
import { NavLink } from "react-router"

import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"

const navItems = [
  { label: "새 검증", href: "/app/new", icon: Sparkles },
  { label: "백로그", href: "/app/backlog", icon: ListChecks },
  // { label: "대시보드", href: "/app/dashboard", icon: LayoutDashboard }, // 추후 추가
  { label: "설정", href: "/app/settings", icon: Settings },
]

interface AppShellProps {
  title: string
  description?: string
  children: React.ReactNode
  actions?: React.ReactNode
}

export function AppShell({ title, description, actions, children }: AppShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen w-full bg-muted/40 font-sans">
      {/* Sidebar (Desktop) */}
      <aside className="hidden w-64 flex-col border-r border-border/50 bg-background md:flex fixed h-full inset-y-0 z-30">
        <div className="flex h-16 items-center border-b border-border/50 px-6">
          <NavLink className="flex items-center gap-2 font-bold font-heading text-lg" to="/app/new">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-foreground text-xs">
              VO
            </span>
            Validated Opportunity
          </NavLink>
        </div>
        <div className="flex-1 overflow-auto py-4 px-3">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted/80 hover:text-foreground",
                    isActive ? "bg-muted text-foreground font-semibold" : "text-muted-foreground"
                  )
                }
                to={item.href}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="border-t border-border/50 p-4">
           {/* Free Plan Status */}
           <div className="mb-4 rounded-lg bg-muted/50 p-3 text-xs">
              <div className="flex items-center justify-between font-medium mb-1">
                 <span>Free Plan</span>
                 <span className="text-muted-foreground">Active</span>
              </div>
              <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                 <div className="h-full bg-primary/80 w-[40%]" />
              </div>
              <p className="mt-1.5 text-[10px] text-muted-foreground">월 20회 중 8회 사용</p>
           </div>
           
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                    U
                 </div>
                 <div className="flex flex-col text-xs">
                    <span className="font-semibold">User</span>
                    <span className="text-muted-foreground">Free Account</span>
                 </div>
              </div>
               <form method="post" action="/logout">
                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground hover:text-foreground" type="submit">
                    <LogOut className="h-4 w-4" />
                </Button>
               </form>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1 md:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-border/50 bg-background/80 px-6 backdrop-blur-md">
           {/* Mobile Menu Toggle */}
           <Button 
             variant="outline" 
             size="icon" 
             className="shrink-0 md:hidden"
             onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
             <Menu className="h-5 w-5" />
             <span className="sr-only">Toggle navigation menu</span>
           </Button>

           {/* Mobile Menu Overlay */}
           {isMobileMenuOpen && (
             <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden">
               <div className="fixed inset-y-0 left-0 z-50 w-3/4 max-w-sm border-r border-border bg-background p-6 shadow-lg sm:max-w-sm">
                 <div className="flex items-center justify-between mb-8">
                   <span className="font-bold font-heading text-lg">Menu</span>
                   <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                     <X className="h-5 w-5" />
                   </Button>
                 </div>
                 <nav className="grid gap-4 text-lg font-medium">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.href}
                            to={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={({ isActive }) => cn(
                                "flex items-center gap-4 px-2 py-1 text-muted-foreground hover:text-foreground",
                                 isActive && "text-foreground font-semibold"
                            )}
                        >
                        <item.icon className="h-5 w-5" />
                        {item.label}
                        </NavLink>
                    ))}
                 </nav>
               </div>
             </div>
           )}
          
          <div className="w-full flex justify-end md:hidden">
               <span className="font-heading font-bold text-sm">VO App</span>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-10 max-w-6xl mx-auto w-full">
            <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight font-heading">{title}</h1>
                    {description && <p className="text-muted-foreground">{description}</p>}
                </div>
                <div className="flex items-center gap-2">
                    {actions}
                </div>
            </div>
            {children}
        </main>
      </div>
    </div>
  )
}
