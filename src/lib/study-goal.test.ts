import { describe, expect, it } from "vitest";
import { DAILY_GOAL_STORAGE_KEY, DEFAULT_DAILY_GOAL_MINUTES, getStudyAnalytics, goalInputToMinutes, readDailyGoal, writeDailyGoal } from "./study-goal";
import { deleteStoredSession, editStoredSession } from "./study-session-storage";
import type { StudySession } from "./study-session";

const today = new Date(2026, 11, 16, 12);
const session: StudySession = { id: "today", subject: "Math", topic: "Algebra", date: "2026-12-16", duration: 45, notes: "" };
const monday: StudySession = { ...session, id: "monday", date: "2026-12-14", duration: 25 };

describe("daily goal storage and input", () => {
  it("defaults to 60 minutes when storage is empty or invalid", () => {
    expect(DEFAULT_DAILY_GOAL_MINUTES).toBe(60);
    for (const value of [null, "broken", "{}", "0", "-1", '"90"']) expect(readDailyGoal({ getItem: () => value })).toBe(60);
  });
  it("updates immediately and restores a goal unchanged", () => {
    const storage = new Map<string, string>();
    expect(writeDailyGoal({ setItem: (key, value) => { storage.set(key, value); } }, 90)).toBe(true);
    expect(storage.get(DAILY_GOAL_STORAGE_KEY)).toBe("90");
    expect(readDailyGoal({ getItem: (key) => storage.get(key) ?? null })).toBe(90);
  });
  it("accepts positive minutes or hours and converts hours to minutes", () => {
    expect(goalInputToMinutes("90", "minutes")).toBe(90);
    expect(goalInputToMinutes("1.5", "hours")).toBe(90);
    for (const value of ["", "0", "-10", "abc", "Infinity"]) expect(goalInputToMinutes(value, "minutes")).toBeNull();
  });
  it("rejects invalid writes and handles unavailable storage safely", () => {
    let writes = 0;
    expect(writeDailyGoal({ setItem: () => { writes++; } }, -1)).toBe(false);
    expect(writes).toBe(0);
    expect(writeDailyGoal({ setItem: () => { throw new Error("quota"); } }, 90)).toBe(false);
    expect(readDailyGoal({ getItem: () => { throw new Error("disabled"); } })).toBe(60);
  });
});

describe("live study analytics", () => {
  it("calculates today’s actual time and goal percentage", () => {
    expect(getStudyAnalytics([session, monday], 60, today)).toMatchObject({ todayMinutes: 45, percentage: 75, progress: 75 });
  });
  it("preserves exceeded goals while clamping only the bar", () => {
    expect(getStudyAnalytics([{ ...session, duration: 90 }], 60, today)).toMatchObject({ todayMinutes: 90, percentage: 150, progress: 100 });
  });
  it("uses the Monday-start current week and seven-day average", () => {
    const analytics = getStudyAnalytics([session, monday, { ...session, id: "past", date: "2026-12-13", duration: 100 }], 60, today);
    expect(analytics.days.map((day) => day.minutes)).toEqual([25, 0, 45, 0, 0, 0, 0]);
    expect(analytics.weeklyMinutes).toBe(70);
    expect(analytics.averageMinutes).toBe(10);
  });
  it("updates progress and weekly values after add, edit and delete", () => {
    const added = [session, monday];
    expect(getStudyAnalytics(added, 60, today).weeklyMinutes).toBe(70);
    const edited = editStoredSession(added, { ...session, duration: 65, date: "2026-12-15" });
    expect(getStudyAnalytics(edited, 60, today)).toMatchObject({ todayMinutes: 0, weeklyMinutes: 90 });
    expect(getStudyAnalytics(edited, 60, today).days.map((day) => day.minutes)).toEqual([25, 65, 0, 0, 0, 0, 0]);
    expect(getStudyAnalytics(deleteStoredSession(edited, session.id), 60, today)).toMatchObject({ todayMinutes: 0, weeklyMinutes: 25 });
  });
  it("recalculates when a goal changes and handles empty sessions", () => {
    expect(getStudyAnalytics([session], 90, today).percentage).toBe(50);
    expect(getStudyAnalytics([], 60, today)).toMatchObject({ todayMinutes: 0, weeklyMinutes: 0, averageMinutes: 0, progress: 0, percentage: 0 });
  });
});