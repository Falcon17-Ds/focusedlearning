import { ArrowUpRight, BookOpen, ChartNoAxesCombined, CircleCheck, Clock3, Lightbulb, ListChecks, Sparkles, Target, Timer, TrendingUp, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { AddSessionDialog } from "@/components/studysprint/add-session-dialog";
import { RecentSessions } from "@/components/studysprint/recent-sessions";
import { formatStudyDuration, getStudyTotals, type StudySession } from "@/lib/study-session";
import { useStudySessions } from "@/hooks/use-study-sessions";
import { getWeeklyStudy } from "@/lib/weekly-study";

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

function WeeklyActivity({ sessions }: { sessions: StudySession[] }) {
  const days = getWeeklyStudy(sessions, new Date());
  const hasActivity = days.some((day) => day.minutes > 0);
  const maxHours = Math.max(4, Math.ceil(Math.max(...days.map((day) => day.minutes)) / 60));
  return <section className="panel min-w-0 p-5 sm:p-6"><SectionHeading icon={ChartNoAxesCombined} title="Weekly Study Activity" extra={<span className="rounded-md border border-border bg-surface-raised px-2.5 py-1.5 text-[10px] text-muted-foreground">This week</span>} /><div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground"><span className="size-1.5 rounded-full bg-primary" />Study time<span className="ml-auto">Hours</span></div>
    <div className="weekly-chart" role="img" aria-label={hasActivity ? `Weekly study activity: ${days.map((day) => `${day.day} ${day.minutes} minutes`).join(", ")}` : "Weekly study activity chart. No study activity yet."}><div className="absolute top-0 bottom-7 left-0 flex flex-col justify-between text-[9px] text-muted-foreground">{[4, 3, 2, 1, 0].map((n) => <span key={n}>{Math.round(n * maxHours / 4 * 10) / 10}h</span>)}</div><div className="chart-grid">{[0, 1, 2, 3, 4].map((n) => <div key={n} className="chart-line" />)}</div>{hasActivity ? <svg className="absolute inset-y-0 right-0 bottom-7 h-[202px] w-[calc(100%-32px)] text-primary" viewBox="0 0 700 200" preserveAspectRatio="none" aria-hidden="true">{days.map((day, index) => <rect key={day.date} x={index * 100 + 32} y={200 - day.minutes / (maxHours * 60) * 195} width="36" height={day.minutes / (maxHours * 60) * 195} rx="4" fill="currentColor"><title>{day.day}: {day.minutes} minutes</title></rect>)}</svg> : <div className="chart-empty"><span className="mb-3 flex size-10 items-center justify-center rounded-full border border-border bg-surface-raised text-primary"><TrendingUp size={19} /></span><p className="text-xs font-medium">Your momentum, visualised.</p><p className="mt-2 px-4 text-center text-[10px] text-muted-foreground">Your study activity will take shape here.</p></div>}<div className="chart-days text-[9px] text-muted-foreground">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}</div></div>
  </section>;
}

function SmartInsights() {
  return <section className="panel min-w-0 p-5 sm:p-6"><SectionHeading icon={Sparkles} title="Smart Insights" extra={<span className="rounded border border-primary/20 bg-violet-soft px-1.5 py-0.5 text-[8px] font-semibold text-accent-foreground">FOR YOU</span>} /><div className="mt-6 flex items-center gap-3"><span className="icon-tile shrink-0"><Lightbulb size={19} /></span><div><p className="text-xs font-medium">Good habits start small.</p><p className="mt-1 text-[10px] text-muted-foreground">A fresh perspective on your progress</p></div></div><div className="mt-5 border-t border-border pt-5"><p className="text-xs leading-[1.9] text-muted-foreground">Your best study rhythm is uniquely yours. As you study, this space will uncover patterns and celebrate your progress.</p></div><div className="mt-5 flex items-center gap-2 text-[10px] text-cyan"><span className="size-1.5 rounded-full bg-cyan" />Insights grow with you</div></section>;
}

export function Dashboard() {
  const { sessions, addSession, updateSession, deleteSession } = useStudySessions();
  const totals = getStudyTotals(sessions, format(new Date(), "yyyy-MM-dd"));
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
    const hasData = sessions.length > 0 && index < 2;
    const value = index === 0 ? formatStudyDuration(totals.todayMinutes) : String(totals.sessionCount);
    return <article key={title} className="panel summary-card"><div className="flex items-center justify-between"><span className={`icon-tile ${cyan ? "cyan" : ""}`}><Icon size={18} /></span><span className="text-[9px] text-muted-foreground">{hasData ? (index === 0 ? "TODAY" : "TOTAL SESSIONS") : "NOT STARTED"}</span></div><h2 className="mt-4 text-[11px] font-medium text-muted-foreground">{title}</h2><div className="mt-2 flex items-center gap-3"><span className="break-words text-[25px] leading-none text-foreground/80" aria-label={hasData ? `${title}: ${value}` : "No data"}>{hasData ? value : "—"}</span><span className="text-[9px] leading-relaxed text-muted-foreground">{hasData ? (index === 0 ? "Focused time today" : "Every session counts") : note}</span></div></article>;
  })}</div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]"><WeeklyActivity sessions={sessions} /><SmartInsights /></div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]"><section className="panel min-w-0 p-5 sm:p-6"><SectionHeading icon={HistoryIcon} title="Recent Study Sessions" extra={<span className="text-[10px] text-muted-foreground">{sessions.length ? `${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}` : "A clean slate"}</span>} />{sessions.length ? <RecentSessions sessions={sessions} onEdit={editSession} onDelete={removeSession} /> : <EmptyState icon={Timer} title="Your story starts with one session." description="When you begin studying, your recent sessions will find a home here." compact />}</section><section className="panel insight-feature flex flex-col p-6"><span className="mb-4 flex size-10 items-center justify-center rounded-lg border border-primary/20 bg-violet-soft text-primary"><Target size={21} /></span><p className="text-[9px] font-semibold tracking-[0.12em] text-accent-foreground">A LITTLE INSPIRATION</p><h2 className="mt-3 max-w-[230px] text-[22px] font-semibold leading-snug">Progress isn’t a sprint.<br />It’s showing up.</h2><p className="mt-3 max-w-[245px] text-xs leading-relaxed text-muted-foreground">Big goals are built on small, focused moments. You’ve got this.</p><span className="mt-auto flex items-center gap-2 pt-5 text-[10px] font-medium text-accent-foreground">Make room for your potential <ArrowUpRight size={13} /></span></section></div></>;
}

const HistoryIcon = ListChecks;