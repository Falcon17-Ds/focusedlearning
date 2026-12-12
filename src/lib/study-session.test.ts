import { describe, expect, it } from "vitest";
import { getStudyTotals, studySessionSchema, type StudySession } from "./study-session";

const valid = { subject: "Mathematics", topic: "Calculus", date: "2026-12-12", duration: "45", notes: "" };
describe("Study session validation", () => {
  it("requires a nonblank subject", () => {
    expect(studySessionSchema.safeParse({ ...valid, subject: "  " }).success).toBe(false);
  });
  it("requires a nonblank topic", () => {
    expect(studySessionSchema.safeParse({ ...valid, topic: "  " }).success).toBe(false);
  });
  it("requires positive numeric duration", () => {
    for (const duration of ["", "0", "-2", "abc", "Infinity"]) expect(studySessionSchema.safeParse({ ...valid, duration }).success).toBe(false);
    expect(studySessionSchema.parse({ ...valid, duration: "0.5" }).duration).toBe(0.5);
  });
  it("requires a valid calendar date", () => {
    for (const date of ["", "invalid", "2026-02-30", "2026-13-01", "2026-2-01"]) expect(studySessionSchema.safeParse({ ...valid, date }).success).toBe(false);
    expect(studySessionSchema.parse({ ...valid, date: "2024-02-29" }).date).toBe("2024-02-29");
  });
  it("accepts optional empty notes and trims text", () => {
    expect(studySessionSchema.parse({ ...valid, subject: " Mathematics " }).subject).toBe("Mathematics");
    expect(studySessionSchema.parse(valid).notes).toBe("");
  });
  it("counts saved sessions immediately and totals only today's study time", () => {
    const sessions: StudySession[] = [
      { ...studySessionSchema.parse(valid), id: "first" },
      { ...studySessionSchema.parse({ ...valid, duration: "30" }), id: "second" },
      { ...studySessionSchema.parse({ ...valid, date: "2026-12-11", duration: "90" }), id: "past" },
    ];
    expect(getStudyTotals(sessions, "2026-12-12")).toEqual({ sessionCount: 3, todayMinutes: 75 });
    expect(getStudyTotals([], "2026-12-12")).toEqual({ sessionCount: 0, todayMinutes: 0 });
  });
});