import { format, subDays } from "date-fns";
import type { StudySession } from "@/lib/study-session";

export type StudyDateFilter = "all" | "today" | "7days" | "30days";
export type StudySessionFilters = { search: string; subject: string; date: StudyDateFilter };
export const DEFAULT_SESSION_FILTERS: StudySessionFilters = { search: "", subject: "", date: "all" };

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function getSessionSubjects(sessions: StudySession[]) {
  const subjects = new Map<string, string>();
  for (const session of sessions) {
    const key = normalize(session.subject);
    if (!subjects.has(key)) subjects.set(key, session.subject.trim());
  }
  return [...subjects.values()].sort((a, b) => a.localeCompare(b));
}

export function filterStudySessions(sessions: StudySession[], filters: StudySessionFilters, now: Date = new Date()) {
  const search = normalize(filters.search);
  const subject = normalize(filters.subject);
  const today = format(now, "yyyy-MM-dd");
  const start = filters.date === "today" ? today : format(subDays(now, filters.date === "7days" ? 6 : 29), "yyyy-MM-dd");
  return sessions.filter((session) =>
    (!search || normalize(session.subject).includes(search) || normalize(session.topic).includes(search)) &&
    (!subject || normalize(session.subject) === subject) &&
    (filters.date === "all" || (session.date >= start && session.date <= today)),
  );
}