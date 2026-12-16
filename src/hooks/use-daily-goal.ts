import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DAILY_GOAL_STORAGE_KEY, DEFAULT_DAILY_GOAL_MINUTES, readDailyGoal, writeDailyGoal } from "@/lib/study-goal";

export function useDailyGoal() {
  const [goal, setGoal] = useState(DEFAULT_DAILY_GOAL_MINUTES);
  useEffect(() => {
    function restore() {
      try { setGoal(readDailyGoal(window.localStorage)); } catch { /* Keep the default when storage is disabled. */ }
    }
    restore();
    function onStorage(event: StorageEvent) { if (event.key === DAILY_GOAL_STORAGE_KEY || event.key === null) restore(); }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function saveGoal(minutes: number) {
    try {
      if (!writeDailyGoal(window.localStorage, minutes)) throw new Error("Goal not saved");
      setGoal(minutes);
      toast.success("Daily study goal updated!");
      return true;
    } catch {
      toast.error("Your goal couldn’t be saved.", { description: "Allow browser storage or free up space, then try again. Your previous goal is unchanged." });
      return false;
    }
  }
  return { goal, saveGoal };
}