import { useRef, useState, type FormEvent } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays, Check, Pencil, Plus, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { isStudyDate, studySessionSchema, type StudySession, type StudySessionInput } from "@/lib/study-session";

type Errors = Partial<Record<keyof StudySessionInput, string>>;
const emptyForm: StudySessionInput = { subject: "", topic: "", date: "", duration: "", notes: "" };

export function AddSessionDialog({ onSave, session }: { onSave: (session: StudySession) => boolean; session?: StudySession }) {
  const [open, setOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [values, setValues] = useState<StudySessionInput>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const sessionId = useRef<string | null>(null);
  const submitted = useRef(false);

  function changeOpen(next: boolean) {
    if (next) {
      sessionId.current = session?.id ?? crypto.randomUUID();
      submitted.current = false;
    }
    setOpen(next);
    setCalendarOpen(false);
    setErrors({});
    setValues(next ? (session ? { subject: session.subject, topic: session.topic, date: session.date, duration: String(session.duration), notes: session.notes } : { ...emptyForm, date: format(new Date(), "yyyy-MM-dd") }) : emptyForm);
  }
  function update(field: keyof StudySessionInput, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) {
      const result = studySessionSchema.safeParse(next);
      const issue = result.success ? undefined : result.error.issues.find((item) => item.path[0] === field);
      setErrors((previous) => { const updated = { ...previous }; if (issue) updated[field] = issue.message; else delete updated[field]; return updated; });
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitted.current) return;
    const result = studySessionSchema.safeParse(values);
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (key === "subject" || key === "topic" || key === "date" || key === "duration" || key === "notes") next[key] ??= issue.message;
      }
      setErrors(next);
      const first = result.error.issues[0]?.path[0];
      if (typeof first === "string") {
        const element = event.currentTarget.elements.namedItem(first);
        if (element instanceof HTMLElement) element.focus();
      }
      return;
    }
    const id = sessionId.current ?? crypto.randomUUID();
    sessionId.current = id;
    if (!onSave({ ...result.data, id })) return;
    submitted.current = true;
    changeOpen(false);
  }
  function error(field: keyof StudySessionInput) {
    return errors[field] ? <p id={`${field}-error`} className="text-xs text-destructive" role="alert">{errors[field]}</p> : null;
  }
  return <Dialog open={open} onOpenChange={changeOpen}><DialogTrigger asChild>{session ? <Button variant="ghost" size="icon" aria-label={`Edit ${session.subject} session`} title="Edit session"><Pencil /></Button> : <Button className="h-10 w-full shadow-md sm:w-auto"><Plus />Add Study Session</Button>}</DialogTrigger><DialogContent className="max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] overflow-y-auto rounded-lg border-border bg-card p-5 sm:p-7">
    <DialogHeader className="gap-2 text-left"><span className="icon-tile mb-1"><Timer size={20} /></span><DialogTitle className="text-xl">{session ? "Edit Study Session" : "Add Study Session"}</DialogTitle><DialogDescription className="text-xs leading-relaxed">{session ? "Fine-tune the details of your focused moment." : "A focused moment worth remembering. Record what you studied."}</DialogDescription></DialogHeader>
    <form onSubmit={submit} noValidate className="mt-1 space-y-4">
      <div className="space-y-2"><Label htmlFor="subject" className="text-xs">Subject name <span className="text-primary">*</span></Label><Input id="subject" name="subject" placeholder="e.g. Mathematics" value={values.subject} maxLength={100} onChange={(e) => update("subject", e.target.value)} aria-required="true" aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "subject-error" : undefined} />{error("subject")}</div>
      <div className="space-y-2"><Label htmlFor="topic" className="text-xs">Topic or chapter <span className="text-primary">*</span></Label><Input id="topic" name="topic" placeholder="e.g. Chapter 4 — Calculus" value={values.topic} maxLength={200} onChange={(e) => update("topic", e.target.value)} aria-required="true" aria-invalid={Boolean(errors.topic)} aria-describedby={errors.topic ? "topic-error" : undefined} />{error("topic")}</div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div className="min-w-0 space-y-2"><Label htmlFor="date" className="text-xs">Study date <span className="text-primary">*</span></Label><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1"><Input id="date" name="date" placeholder="YYYY-MM-DD" value={values.date} maxLength={10} onChange={(e) => update("date", e.target.value)} aria-required="true" aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "date-error" : undefined} /><Popover open={calendarOpen} onOpenChange={setCalendarOpen}><PopoverTrigger asChild><Button type="button" variant="outline" size="icon" aria-label="Choose study date" title="Choose study date"><CalendarDays /></Button></PopoverTrigger><PopoverContent align="start" className="w-auto p-0"><Calendar mode="single" selected={isStudyDate(values.date) ? parseISO(values.date) : undefined} onSelect={(date) => { update("date", date ? format(date, "yyyy-MM-dd") : ""); setCalendarOpen(false); }} defaultMonth={isStudyDate(values.date) ? parseISO(values.date) : new Date()} className="pointer-events-auto p-3" /></PopoverContent></Popover></div>{error("date")}</div>
      <div className="min-w-0 space-y-2"><Label htmlFor="duration" className="text-xs">Duration in minutes <span className="text-primary">*</span></Label><Input id="duration" name="duration" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 45" value={values.duration} onChange={(e) => update("duration", e.target.value)} aria-required="true" aria-invalid={Boolean(errors.duration)} aria-describedby={errors.duration ? "duration-error" : undefined} />{error("duration")}</div></div>
      <div className="space-y-2"><Label htmlFor="notes" className="text-xs">Notes <span className="font-normal text-muted-foreground">(optional)</span></Label><Textarea id="notes" name="notes" placeholder="What clicked? What would you like to revisit?" className="min-h-20 resize-y" maxLength={2000} value={values.notes} onChange={(e) => update("notes", e.target.value)} aria-invalid={Boolean(errors.notes)} aria-describedby={errors.notes ? "notes-error" : undefined} />{error("notes")}</div>
      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={() => changeOpen(false)}>Cancel</Button><Button type="submit"><Check />{session ? "Save Changes" : "Save Session"}</Button></div>
    </form>
  </DialogContent></Dialog>;
}