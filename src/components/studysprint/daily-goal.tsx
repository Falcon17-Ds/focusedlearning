import { useState, type FormEvent } from "react";
import { Check, Pencil, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { goalInputToMinutes, getStudyAnalytics } from "@/lib/study-goal";
import { formatStudyDuration } from "@/lib/study-session";

export function GoalEditor({ goal, onSave }: { goal: number; onSave: (minutes: number) => boolean }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(String(goal));
  const [unit, setUnit] = useState<"minutes" | "hours">("minutes");
  const [error, setError] = useState("");
  function changeOpen(next: boolean) { setOpen(next); setValue(String(goal)); setUnit("minutes"); setError(""); }
  function submit(event: FormEvent) {
    event.preventDefault();
    const minutes = goalInputToMinutes(value, unit);
    if (minutes === null) { setError("Please enter a study goal greater than 0."); return; }
    if (onSave(minutes)) changeOpen(false);
  }
  return <Dialog open={open} onOpenChange={changeOpen}><DialogTrigger asChild><Button variant="outline" size="sm"><Pencil size={14} />Update Goal</Button></DialogTrigger><DialogContent className="max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] overflow-y-auto rounded-lg bg-card p-5 sm:p-7"><DialogHeader className="gap-2 text-left"><span className="icon-tile mb-1"><Target size={20} /></span><DialogTitle>Daily Study Goal</DialogTitle><DialogDescription>A little focus, every day. Set a goal that works for you.</DialogDescription></DialogHeader><form onSubmit={submit} noValidate className="mt-3 space-y-5"><div className="grid grid-cols-[minmax(0,1fr)_130px] gap-3"><div className="space-y-2"><Label htmlFor="daily-goal">Study time</Label><Input id="daily-goal" type="number" min="0" step="any" inputMode="decimal" value={value} onChange={(event) => { setValue(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "goal-error" : undefined} /></div><div className="space-y-2"><Label htmlFor="goal-unit">Unit</Label><Select value={unit} onValueChange={(next) => { if (next !== "minutes" && next !== "hours") return; const converted = goalInputToMinutes(value, unit); if (converted !== null) setValue(String(next === "hours" ? converted / 60 : converted)); setUnit(next); }}><SelectTrigger id="goal-unit"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="minutes">Minutes</SelectItem><SelectItem value="hours">Hours</SelectItem></SelectContent></Select></div></div>{error && <p id="goal-error" role="alert" className="text-xs text-destructive">{error}</p>}<div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={() => changeOpen(false)}>Cancel</Button><Button type="submit"><Check />Save Goal</Button></div></form></DialogContent></Dialog>;
}

export function DailyGoal({ goal, analytics, onSave }: { goal: number; analytics: ReturnType<typeof getStudyAnalytics>; onSave: (minutes: number) => boolean }) {
  return <section className="panel min-w-0 p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2.5 text-sm font-semibold"><Target size={17} className="text-primary" />Today’s Goal Progress</h2><GoalEditor goal={goal} onSave={onSave} /></div><div className="mt-6 grid grid-cols-2 gap-4"><div><p className="text-xs text-muted-foreground">Studied today</p><p className="mt-2 break-words text-2xl font-semibold" aria-label={`Studied today: ${formatStudyDuration(analytics.todayMinutes)}`}>{formatStudyDuration(analytics.todayMinutes)}</p></div><div><p className="text-xs text-muted-foreground">Daily goal</p><p className="mt-2 break-words text-2xl font-semibold text-cyan" aria-label={`Daily goal: ${formatStudyDuration(goal)}`}>{formatStudyDuration(goal)}</p></div></div><div className="mt-6 flex justify-between gap-3 text-xs"><span className="text-muted-foreground">{analytics.todayMinutes >= goal ? "Goal achieved — keep your momentum!" : `${formatStudyDuration(goal - analytics.todayMinutes)} to go`}</span><span className="shrink-0 font-semibold text-cyan" aria-label={`Goal completed: ${analytics.percentage}%`}>{analytics.percentage}%</span></div><Progress className="mt-3 h-2.5" value={analytics.progress} aria-label="Daily goal progress" aria-valuetext={`${analytics.percentage}% completed, ${formatStudyDuration(analytics.todayMinutes)} of ${formatStudyDuration(goal)}`} /></section>;
}