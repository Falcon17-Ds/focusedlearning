import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { StudySession } from "@/lib/study-session";
import { readStudySessions, STUDY_SESSIONS_STORAGE_KEY, uniqueStudySessions, writeStudySessions } from "@/lib/study-session-storage";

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

  function addSession(session: StudySession) {
    try {
      const storage = window.localStorage;
      const stored = readStudySessions(storage);
      const next = uniqueStudySessions([session, ...stored, ...current.current]);
      if (!writeStudySessions(storage, next)) throw new Error("Storage write failed");
      current.current = next;
      setSessions(next);
      return true;
    } catch {
      toast.error("Your session couldn’t be saved.", { description: "Your browser storage is unavailable or full. Free up space or allow browser storage, then try again. Your form is still here." });
      return false;
    }
  }

  return { sessions, addSession };
}