import { describe, expect, it } from "vitest";
import { getWeeklyStudy } from "./weekly-study";
import { deleteStoredSession, editStoredSession } from "./study-session-storage";
import { getStudyTotals, type StudySession } from "./study-session";

describe("Weekly study updates", () => {
  const first: StudySession = { id: "first", subject: "Math", topic: "Algebra", date: "2026-12-14", duration: 45, notes: "" };
  const other = { ...first, id: "other", duration: 30 };
  it("updates the correct chart days and today's total after editing date and duration", () => {
    const edited = editStoredSession([first, other], { ...first, date: "2026-12-15", duration: 60 });
    const week = getWeeklyStudy(edited, new Date(2026, 11, 14));
    expect(week[0]?.minutes).toBe(30);
    expect(week[1]?.minutes).toBe(60);
    expect(getStudyTotals(edited, "2026-12-14")).toEqual({ sessionCount: 2, todayMinutes: 30 });
  });
  it("removes deleted time from chart and statistics while retaining other sessions", () => {
    const remaining = deleteStoredSession([first, other], first.id);
    expect(getWeeklyStudy(remaining, new Date(2026, 11, 14))[0]?.minutes).toBe(30);
    expect(getStudyTotals(remaining, "2026-12-14")).toEqual({ sessionCount: 1, todayMinutes: 30 });
  });
});