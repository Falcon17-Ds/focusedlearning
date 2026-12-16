import { ArrowUpRight, BookOpen, CircleCheck, Clock3, Lightbulb, ListChecks, Sparkles, Target, Timer, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { AddSessionDialog } from "@/components/studysprint/add-session-dialog";
import { RecentSessions } from "@/components/studysprint/recent-sessions";
import { formatStudyDuration, getStudyTotals, type StudySession } from "@/lib/study-session";
import { useStudySessions } from "@/hooks/use-study-sessions";
import { WeeklyActivity } from "@/components/studysprint/weekly-activity";
import { DailyGoal } from "@/components/studysprint/daily-goal";
import { useDailyGoal } from "@/hooks/use-daily-goal";
import { useStudyToday } from "@/hooks/use-study-today";
import { getStudyAnalytics } from "@/lib/study-goal";

export function PageHeading({ title, subtitle, eyebrow = "YOUR WORKSPACE" }: { title: string; subtitle: string; eyebrow?: string }) {
  return <div className="mb-8"><div className="mb-3 flex items-center gap-2 text-[10px] font-semibold tracking-[0.13em] text-primary"><span className="h-px w-5 bg-primary" />{eyebrow}</div><h1 className="text-[27px] font-semibold leading-tight sm:text-[32px]">{title}</h1><p className="mt-3 text-[13px] text-muted-foreground">{subtitle}</p></div>;
}

export function EmptyState({ icon: Icon, title, description, compact = false }: { icon: LucideIcon; title: string; description: string; compact?: boolean }) {
  return <div className={`flex flex-col items-center justify-center px-5 text-center ${compact ? "py-7" : "py-12"}`}><span className="empty-icon mb-5"><Icon size={27} strokeWidth={1.4} /></span><h3 className="text-[13px] font-semibold">{title}</h3><p className="mt-2 max-w-[260px] text-xs leading-relaxed text-muted-foreground">{description}</p></div>;
}

export function SectionHeading({ icon: Icon, title, extra }: { icon: LucideIcon; title: string; extra?: ReactNode }) {
  return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><h2 className="flex min-w-0 items-center gap-2.5 text-[14px] font-semibold"><Icon size={17} className="shrink-0 text-muted-foreground" />{title}</h2>{extra}</div>;
}

const summaries = [
  { title: "Today's Study Time", icon: Clock3, note: "Time well spent starts here", cyan: false },
  { title: "Study Sessions", icon: BookOpen, note: "Your first session awaits", cyan: true },
  { title: "Daily Goal", icon: Target, note: "A little direction goes a long way", cyan: false },
  { title: "Goal Completion", icon: CircleCheck, note: "Every step forward counts", cyan: true },
];


function SmartInsights() {
  return <section className="panel min-w-0 p-5 sm:p-6"><SectionHeading icon={Sparkles} title="Smart Insights" extra={<span className="rounded border border-primary/20 bg-violet-soft px-1.5 py-0.5 text-[8px] font-semibold text-accent-foreground">FOR YOU</span>} /><div className="mt-6 flex items-center gap-3"><span className="icon-tile shrink-0"><Lightbulb size={19} /></span><div><p className="text-xs font-medium">Good habits start small.</p><p className="mt-1 text-[10px] text-muted-foreground">A fresh perspective on your progress</p></div></div><div className="mt-5 border-t border-border pt-5"><p className="text-xs leading-[1.9] text-muted-foreground">Your best study rhythm is uniquely yours. As you study, this space will uncover patterns and celebrate your progress.</p></div><div className="mt-5 flex items-center gap-2 text-[10px] text-cyan"><span className="size-1.5 rounded-full bg-cyan" />Insights grow with you</div></section>;
}

export function Dashboard() {
  const { sessions, addSession, updateSession, deleteSession } = useStudySessions();
  const today = useStudyToday();
  const { goal, saveGoal } = useDailyGoal();
  const totals = getStudyTotals(sessions, format(today, "yyyy-MM-dd"));
  const analytics = getStudyAnalytics(sessions, goal, today);
  function saveSession(session: StudySession) {
    if (!addSession(session)) return false;
    toast.success("Study session saved!", { description: `${session.subject} · ${formatStudyDuration(session.duration)}. Every focused moment counts.` });
    return true;
  }
  function editSession(session: StudySession) {
    if (!updateSession(session)) return false;
    toast.success("Study session updated!");
    return true;
  }
  function removeSession(id: string) {
    if (!deleteSession(id)) return false;
    toast.success("Study session deleted.");
    return true;
  }
  return <><div className="mb-8 grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0 [&>div]:mb-0"><PageHeading title="Your progress starts here." subtitle="Make every study session count." /></div><AddSessionDialog onSave={saveSession} /></div><div className="mb-7 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{summaries.map(({ title, icon: Icon, note, cyan }, index) => {
    const hasData = index >= 2 || sessions.length > 0;
    const value = index === 0 ? formatStudyDuration(totals.todayMinutes) : index === 1 ? String(totals.sessionCount) : index === 2 ? formatStudyDuration(goal) : `${analytics.percentage}%`;
    return <article key={title} className="panel summary-card"><div className="flex items-center justify-between"><span className={`icon-tile ${cyan ? "cyan" : ""}`}><Icon size={18} /></span><span className="text-[9px] text-muted-foreground">{hasData ? (index === 1 ? "TOTAL SESSIONS" : "TODAY") : "NOT STARTED"}</span></div><h2 className="mt-4 text-[11px] font-medium text-muted-foreground">{title}</h2><div className="mt-2 flex items-center gap-3"><span className="break-words text-[25px] leading-none text-foreground/80" aria-label={hasData ? `${title}: ${value}` : "No data"}>{hasData ? value : "—"}</span><span className="text-[9px] leading-relaxed text-muted-foreground">{hasData ? (index === 0 ? "Focused time today" : index === 1 ? "Every session counts" : index === 2 ? "Your daily intention" : analytics.percentage >= 100 ? "Goal achieved!" : "Every step counts") : note}</span></div></article>;
  })}</div>
    <div className="mb-5"><DailyGoal goal={goal} analytics={analytics} onSave={saveGoal} /></div><div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]"><WeeklyActivity sessions={sessions} today={today} /><SmartInsights /></div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]"><section className="panel min-w-0 p-5 sm:p-6"><SectionHeading icon={HistoryIcon} title="Recent Study Sessions" extra={<span className="text-[10px] text-muted-foreground">{sessions.length ? `${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}` : "A clean slate"}</span>} />{sessions.length ? <RecentSessions sessions={sessions} onEdit={editSession} onDelete={removeSession} /> : <EmptyState icon={Timer} title="Your story starts with one session." description="When you begin studying, your recent sessions will find a home here." compact />}</section><section className="panel insight-feature flex flex-col p-6"><span className="mb-4 flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-violet-soft text-primary"><Target size={21} /></span><p className="text-[9px] font-semibold tracking-[0.12em] text-accent-foreground">A LITTLE INSPIRATION</p><h2 className="mt-3 max-w-[230px] text-[22px] font-semibold leading-snug">Progress isn’t a sprint.<br />It’s showing up.</h2><p className="mt-3 max-w-[245px] text-xs leading-relaxed text-muted-foreground">Big goals are built on small, focused moments. You’ve got this.</p><span className="mt-auto flex items-center gap-2 pt-5 text-[10px] font-medium text-accent-foreground">Make room for your potential <ArrowUpRight size={13} /></span></section></div></>;
}

const HistoryIcon = ListChecks;