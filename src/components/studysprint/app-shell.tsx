import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, ChartNoAxesCombined, ChevronRight, History, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Settings2, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const navigation = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard },
  { title: "Study History", to: "/study-history", icon: History },
  { title: "Goals & Analytics", to: "/goals", icon: ChartNoAxesCombined },
  { title: "Settings", to: "/settings", icon: Settings2 },
] as const;

function Brand({ collapsed = false }: { collapsed?: boolean }) {
  return <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="StudySprint home"><span className="brand-mark shrink-0"><Zap size={23} fill="currentColor" /></span>{!collapsed && <span className="text-[20px] font-bold">Study<span className="text-primary">Sprint</span></span>}</Link>;
}

function SidebarContent({ collapsed = false, close }: { collapsed?: boolean; close?: () => void }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return <div className="sidebar-inner">
    <div className="px-2"><Brand collapsed={collapsed} />{!collapsed && <p className="mt-3 text-[11px] text-muted-foreground">Plan Smart. Study Better.</p>}</div>
    {!collapsed && <p className="mt-12 mb-3 px-3 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground">WORKSPACE</p>}
    <nav aria-label="Main navigation" className={`space-y-2 ${collapsed ? "mt-12" : ""}`}>{navigation.map(({ title, to, icon: Icon }) => <Link key={to} to={to} onClick={close} title={collapsed ? title : undefined} aria-current={pathname === to ? "page" : undefined} className={`nav-link ${pathname === to ? "active" : ""}`}><Icon size={18} className="shrink-0" />{!collapsed && <span>{title}</span>}</Link>)}</nav>
    <div className="mt-auto">{!collapsed && <div className="mb-7 border-t border-border px-3 pt-6"><span className="icon-tile mb-3"><Sparkles size={18} /></span><p className="text-xs font-semibold">Small steps. Big progress.</p><p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">A little focus today goes a long way tomorrow.</p></div>}<div className={`flex items-center gap-3 border-t border-border pt-5 ${collapsed ? "justify-center" : "px-3"}`}><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-soft text-xs font-semibold text-accent-foreground">S</span>{!collapsed && <div><p className="text-xs font-medium">Your workspace</p><p className="mt-1 text-[10px] text-muted-foreground">A fresh start awaits</p></div>}</div></div>
  </div>;
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const currentPage = navigation.find((item) => item.to === pathname)?.title ?? "Workspace";
  return <div className={`app-shell ${collapsed ? "is-collapsed" : ""}`}>
    <aside className="desktop-sidebar"><SidebarContent collapsed={collapsed} /></aside>
    <div className="min-w-0"><header className="grid h-[74px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-5 md:px-8">
      <div className="flex min-w-0 items-center gap-4"><div className="hidden md:block"><Button variant="ghost" size="icon" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}</Button></div>
      <div className="md:hidden"><Sheet open={mobileOpen} onOpenChange={setMobileOpen}><SheetTrigger asChild><Button variant="ghost" size="icon" aria-label="Open navigation"><Menu /></Button></SheetTrigger><SheetContent side="left" className="w-[280px] bg-sidebar p-0"><SheetTitle className="sr-only">StudySprint navigation</SheetTitle><SidebarContent close={() => setMobileOpen(false)} /></SheetContent></Sheet></div>
      <div className="hidden min-w-0 items-center gap-3 text-xs md:flex"><BookOpen size={16} className="text-muted-foreground" /><span className="text-muted-foreground">Workspace</span><ChevronRight size={12} className="text-muted-foreground" /><span className="truncate font-medium">{currentPage}</span></div><div className="min-w-0 md:hidden"><Brand /></div></div>
      <div className="flex shrink-0 items-center gap-4"><span className="hidden items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[10px] text-muted-foreground sm:flex"><span className="size-1.5 rounded-full bg-cyan" />Your next chapter starts now</span><span className="flex size-8 items-center justify-center rounded-full border border-border bg-surface-raised text-xs font-medium" aria-label="Student workspace">S</span></div>
    </header><main className="dashboard-main intro-animate">{children}<footer className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5 text-[10px] text-muted-foreground"><span>StudySprint <span className="mx-1.5">·</span> Made for your momentum.</span><span className="flex shrink-0 items-center gap-1.5">One session at a time <ArrowUpRight size={12} /></span></footer></main></div>
  </div>;
}