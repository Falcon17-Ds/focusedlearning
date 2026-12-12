import { format, isValid, parseISO } from "date-fns";
import { z } from "zod";

export function isStudyDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseISO(value);
  return isValid(date) && format(date, "yyyy-MM-dd") === value;
}

export const studySessionSchema = z.object({
  subject: z.string().trim().min(1, "Please enter a subject name.").max(100, "Keep the subject name under 100 characters."),
  topic: z.string().trim().min(1, "Please enter a topic or chapter.").max(200, "Keep the topic under 200 characters."),
  date: z.string().refine(isStudyDate, "Please choose a valid study date (YYYY-MM-DD)."),
  duration: z.string().trim().refine((value) => /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) && Number.isFinite(Number(value)) && Number(value) > 0, "Please enter a duration greater than 0 minutes.").transform(Number),
  notes: z.string().trim().max(2000, "Keep your notes under 2,000 characters."),
});

export type StudySessionInput = z.input<typeof studySessionSchema>;
export type StudySession = z.output<typeof studySessionSchema> & { id: string };

export function getStudyTotals(sessions: StudySession[], today: string) {
  return {
    sessionCount: sessions.length,
    todayMinutes: sessions.filter((session) => session.date === today).reduce((total, session) => total + session.duration, 0),
  };
}

export function formatStudyDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = Math.round((minutes % 60) * 100) / 100;
  return hours ? `${hours}h${remainder ? ` ${remainder}m` : ""}` : `${remainder}m`;
}