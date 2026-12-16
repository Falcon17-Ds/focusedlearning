import { useState } from "react";
import { History, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeading, SectionHeading } from "@/components/studysprint/dashboard";
import { RecentSessions } from "@/components/studysprint/recent-sessions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStudySessions } from "@/hooks/use-study-sessions";
import { DEFAULT_SESSION_FILTERS, filterStudySessions, getSessionSubjects, type StudyDateFilter } from "@/lib/study-session-filters";
import type { StudySession } from "@/lib/study-session";

const dateOptions: { value: StudyDateFilter; label: string }[] = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
];

export function StudyHistory() {
  const { sessions, updateSession, deleteSession } = useStudySessions();
  const [filters, setFilters] = useState(DEFAULT_SESSION_FILTERS);
  const subjects = getSessionSubjects(sessions);
  // Retain the selected option if editing/deleting removes its last session.
  const subjectOptions = filters.subject && !subjects.includes(filters.subject)
    ? [...subjects, filters.subject].sort((a, b) => a.localeCompare(b)) : subjects;
  const matching = filterStudySessions(sessions, filters);
  const active = filters.search !== "" || filters.subject !== "" || filters.date !== "all";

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

  return <>
    <PageHeading title="Every session is a step forward." subtitle="Your focused moments, all in one place." eyebrow="STUDY HISTORY" />
    <section className="panel min-w-0 p-5 sm:p-6">
      <SectionHeading title="All Study Sessions" icon={History} />
      <div className="mt-6 grid min-w-0 gap-4 border-b border-border pb-5 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2 sm:col-span-2 xl:col-span-1">
          <Label htmlFor="session-search" className="text-xs">Search sessions</Label>
          <div className="relative"><Search size={16} className="pointer-events-none absolute top-3 left-3 text-muted-foreground" aria-hidden="true" /><Input id="session-search" type="search" placeholder="Search subject or topic…" value={filters.search} onChange={(event) => setFilters((previous) => ({ ...previous, search: event.target.value }))} className="h-10 bg-surface-raised pl-9" /></div>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor="session-subject-filter" className="text-xs">Subject</Label>
          <Select value={filters.subject ? `subject:${filters.subject}` : "all"} onValueChange={(value) => setFilters((previous) => ({ ...previous, subject: value === "all" ? "" : value.slice(8) }))}>
            <SelectTrigger id="session-subject-filter" className="h-10 min-w-0 bg-surface-raised"><SelectValue /></SelectTrigger>
            <SelectContent className="max-w-[calc(100vw-40px)]"><SelectItem value="all">All Subjects</SelectItem>{subjectOptions.map((subject) => <SelectItem key={subject} value={`subject:${subject}`} className="break-words whitespace-normal">{subject}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor="session-date-filter" className="text-xs">Study date</Label>
          <Select value={filters.date} onValueChange={(value) => { const option = dateOptions.find((item) => item.value === value); if (option) setFilters((previous) => ({ ...previous, date: option.value })); }}>
            <SelectTrigger id="session-date-filter" className="h-10 min-w-0 bg-surface-raised"><SelectValue /></SelectTrigger>
            <SelectContent>{dateOptions.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" aria-atomic="true" className="text-xs text-muted-foreground">{matching.length} of {sessions.length} {sessions.length === 1 ? "session" : "sessions"}</p>
        <Button variant="ghost" size="sm" disabled={!active} onClick={() => setFilters({ ...DEFAULT_SESSION_FILTERS })}><RotateCcw size={14} />Clear Filters</Button>
      </div>
      {matching.length ? <RecentSessions sessions={matching} onEdit={editSession} onDelete={removeSession} /> : active ? <EmptyState icon={Search} title="No matching sessions." description="Try another subject, topic, or date range. Your study sessions are still here." /> : <EmptyState icon={History} title="A new chapter is waiting." description="Your completed study sessions will appear here. For now, enjoy a fresh start." />}
    </section>
  </>;
}