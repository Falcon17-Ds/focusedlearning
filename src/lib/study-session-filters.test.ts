import { describe, expect, it } from "vitest";
import { DEFAULT_SESSION_FILTERS, filterStudySessions, getSessionSubjects } from "./study-session-filters";
import type { StudySession } from "./study-session";

const now = new Date(2026, 11, 16, 23, 30);
const sessions: StudySession[] = [
  { id: "today", subject: "Mathematics", topic: "Calculus", date: "2026-12-16", duration: 45, notes: "Physics" },
  { id: "week", subject: "Physics", topic: "Motion", date: "2026-12-10", duration: 30, notes: "" },
  { id: "outside-week", subject: "Mathematics", topic: "Algebra", date: "2026-12-09", duration: 20, notes: "" },
  { id: "month", subject: "Physics", topic: "Waves", date: "2026-11-17", duration: 60, notes: "" },
  { id: "older", subject: "History", topic: "Rome", date: "2026-11-16", duration: 15, notes: "" },
  { id: "future", subject: "History", topic: "Greece", date: "2026-12-17", duration: 15, notes: "" },
];
const ids = (entries: StudySession[]) => entries.map((entry) => entry.id);

describe("Study history filters", () => {
  it("searches subjects instantly without case sensitivity", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, search: "  mAtHeMaTiCs " }, now))).toEqual(["today", "outside-week"]);
  });
  it("searches topics by partial case-insensitive text", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, search: "cUL" }, now))).toEqual(["today"]);
  });
  it("does not search optional notes", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, search: "physics" }, now))).toEqual(["week", "month"]);
  });
  it("filters by exact subject rather than partial subject text", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, subject: "physics" }, now))).toEqual(["week", "month"]);
    expect(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, subject: "Math" }, now)).toEqual([]);
  });
  it("shows only today's sessions for Today", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, date: "today" }, now))).toEqual(["today"]);
  });
  it("includes today and the preceding six days for Last 7 days", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, date: "7days" }, now))).toEqual(["today", "week"]);
  });
  it("includes today and the preceding 29 days for Last 30 days", () => {
    expect(ids(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, date: "30days" }, now))).toEqual(["today", "week", "outside-week", "month"]);
  });
  it("keeps all dates in All Time including older and future records", () => {
    expect(filterStudySessions(sessions, DEFAULT_SESSION_FILTERS, now)).toEqual(sessions);
  });
  it("combines search, subject and date with AND logic", () => {
    expect(ids(filterStudySessions(sessions, { search: "motion", subject: "Physics", date: "7days" }, now))).toEqual(["week"]);
    expect(filterStudySessions(sessions, { search: "waves", subject: "Physics", date: "7days" }, now)).toEqual([]);
  });
  it("returns no results when nothing matches", () => {
    expect(filterStudySessions(sessions, { ...DEFAULT_SESSION_FILTERS, search: "biology" }, now)).toEqual([]);
  });
  it("builds sorted unique subjects from all saved sessions", () => {
    expect(getSessionSubjects([...sessions, { ...sessions[0], id: "duplicate", subject: "mathematics", topic: "Test", date: "2026-12-16", duration: 10, notes: "" }])).toEqual(["History", "Mathematics", "Physics"]);
  });
  it("never mutates original records or order", () => {
    const original = structuredClone(sessions);
    filterStudySessions(sessions, { search: "Motion", subject: "Physics", date: "7days" }, now);
    getSessionSubjects(sessions);
    expect(sessions).toEqual(original);
  });
});