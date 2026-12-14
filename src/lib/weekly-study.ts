import { addDays, format, startOfWeek } from "date-fns";
import type { StudySession } from "@/lib/study-session";

export function getWeeklyStudy(sessions: StudySession[], today: Date) {
  const start = startOfWeek(today, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);
    const key = format(date, "yyyy-MM-dd");
    return { date: key, day: format(date, "EEE"), minutes: sessions.filter((session) => session.date === key).reduce((total, session) => total + session.duration, 0) };
  });
}