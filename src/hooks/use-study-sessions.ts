import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { StudySession } from "@/lib/study-session";
import { deleteStoredSession, editStoredSession, readStudySessions, STUDY_SESSIONS_STORAGE_KEY, uniqueStudySessions, writeStudySessions } from "@/lib/study-session-storage";

export function useStudySessions() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const current = useRef<StudySession[]>([]);

  useEffect(() => {
    function restore() {
      try {
        const stored = readStudySessions(window.localStorage);
        current.current = stored;
        setSessions(stored);
      } catch {
        // Browser storage can be disabled; keep the app usable and report failures on save.
      }
    }
    restore();
    function onStorage(event: StorageEvent) {
      if (event.key === STUDY_SESSIONS_STORAGE_KEY || event.key === null) restore();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function persistChange(change: (stored: StudySession[]) => StudySession[]) {
    try {
      const storage = window.localStorage;
      const stored = readStudySessions(storage);
      const next = change(stored);
      if (!writeStudySessions(storage, next)) throw new Error("Storage write failed");
      current.current = next;
      setSessions(next);
      return true;
    } catch {
      toast.error("Your changes couldn’t be saved.", { description: "Your browser storage is unavailable or full. Free up space or allow browser storage, then try again. Your existing sessions are unchanged." });
      return false;
    }
  }

  function addSession(session: StudySession) {
    return persistChange((stored) => uniqueStudySessions([session, ...stored]));
  }
  function updateSession(session: StudySession) {
    return persistChange((stored) => {
      if (!stored.some((entry) => entry.id === session.id)) throw new Error("Session no longer exists");
      return editStoredSession(stored, session);
    });
  }
  function deleteSession(id: string) {
    return persistChange((stored) => deleteStoredSession(stored, id));
  }
  return { sessions, addSession, updateSession, deleteSession };
}