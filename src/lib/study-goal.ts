import { getStudyTotals, type StudySession } from "@/lib/study-session";
import { getWeeklyStudy } from "@/lib/weekly-study";
import { format } from "date-fns";

export const DEFAULT_DAILY_GOAL_MINUTES = 60;
export const DAILY_GOAL_STORAGE_KEY = "studysprint.daily-goal.v1";

export function isValidGoal(minutes: unknown): minutes is number {
  return typeof minutes === "number" && Number.isFinite(minutes) && minutes > 0;
}

export function goalInputToMinutes(value: string, unit: "minutes" | "hours") {
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(value.trim())) return null;
  const minutes = Number(value) * (unit === "hours" ? 60 : 1);
  return isValidGoal(minutes) ? minutes : null;
}

export function readDailyGoal(storage: Pick<Storage, "getItem">) {
  try {
    const goal: unknown = JSON.parse(storage.getItem(DAILY_GOAL_STORAGE_KEY) ?? "null");
    return isValidGoal(goal) ? goal : DEFAULT_DAILY_GOAL_MINUTES;
  } catch { return DEFAULT_DAILY_GOAL_MINUTES; }
}

export function writeDailyGoal(storage: Pick<Storage, "setItem">, minutes: number) {
  if (!isValidGoal(minutes)) return false;
  try { storage.setItem(DAILY_GOAL_STORAGE_KEY, JSON.stringify(minutes)); return true; }
  catch { return false; }
}

export function getStudyAnalytics(sessions: StudySession[], goal: number, today: Date) {
  const todayMinutes = getStudyTotals(sessions, format(today, "yyyy-MM-dd")).todayMinutes;
  const days = getWeeklyStudy(sessions, today);
  const weeklyMinutes = days.reduce((sum, day) => sum + day.minutes, 0);
  const percentage = isValidGoal(goal) ? Math.round(todayMinutes / goal * 100) : 0;
  return { todayMinutes, days, weeklyMinutes, averageMinutes: weeklyMinutes / 7, percentage, progress: Math.min(100, Math.max(0, percentage)) };
}