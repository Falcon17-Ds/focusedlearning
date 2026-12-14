import { z } from "zod";
import { studySessionSchema, type StudySession } from "@/lib/study-session";

export const STUDY_SESSIONS_STORAGE_KEY = "studysprint.study-sessions.v1";
const storedSessionSchema = studySessionSchema.extend({
  id: z.string().trim().min(1).max(128),
  duration: z.number().finite().positive(),
  notes: studySessionSchema.shape.notes.default(""),
});

export function uniqueStudySessions(sessions: StudySession[]) {
  const seen = new Set<string>();
  return sessions.filter((session) => {
    if (seen.has(session.id)) return false;
    seen.add(session.id);
    return true;
  });
}

export function parseStoredSessions(raw: string | null): StudySession[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const sessions: StudySession[] = [];
    for (const entry of data) {
      const result = storedSessionSchema.safeParse(entry);
      if (result.success) sessions.push(result.data);
    }
    return uniqueStudySessions(sessions);
  } catch {
    return [];
  }
}

export function readStudySessions(storage: Pick<Storage, "getItem">) {
  return parseStoredSessions(storage.getItem(STUDY_SESSIONS_STORAGE_KEY));
}

export function editStoredSession(sessions: StudySession[], updated: StudySession) {
  return uniqueStudySessions(sessions).map((session) => session.id === updated.id ? { ...updated, id: session.id } : session);
}

export function deleteStoredSession(sessions: StudySession[], id: string) {
  return sessions.filter((session) => session.id !== id);
}

export function writeStudySessions(storage: Pick<Storage, "setItem">, sessions: StudySession[]) {
  const valid = z.array(storedSessionSchema).safeParse(sessions);
  if (!valid.success) return false;
  try {
    storage.setItem(STUDY_SESSIONS_STORAGE_KEY, JSON.stringify(uniqueStudySessions(valid.data)));
    return true;
  } catch {
    return false;
  }
}