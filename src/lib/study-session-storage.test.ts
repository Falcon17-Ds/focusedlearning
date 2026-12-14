import { beforeEach, describe, expect, it } from "vitest";
import { getStudyTotals, type StudySession } from "./study-session";
import { deleteStoredSession, editStoredSession, parseStoredSessions, readStudySessions, STUDY_SESSIONS_STORAGE_KEY, writeStudySessions } from "./study-session-storage";

const session: StudySession = { id: "ca45074f-a2a1-450b-9815-d960b753b7e8", subject: "Mathematics", topic: "Calculus", date: "2026-12-12", duration: 45, notes: "Review tomorrow" };

describe("Study session storage", () => {
  it("edits one session without duplicating or changing its ID or other sessions", () => {
    const other = { ...session, id: "other", subject: "Physics" };
    const updated = { ...session, subject: "Algebra", topic: "Equations", duration: 60, notes: "Done" };
    writeStudySessions(localStorage, editStoredSession([session, other], updated));
    expect(readStudySessions(localStorage)).toEqual([updated, other]);
  });
  it("does not recreate a missing session when editing", () => {
    expect(editStoredSession([], session)).toEqual([]);
  });
  it("deletes only the selected session and persists remaining sessions", () => {
    const other = { ...session, id: "other", subject: "Physics" };
    writeStudySessions(localStorage, deleteStoredSession([session, other], session.id));
    expect(readStudySessions(localStorage)).toEqual([other]);
    expect(deleteStoredSession([other], "missing")).toEqual([other]);
  });
  beforeEach(() => localStorage.clear());
  it("writes new sessions immediately and restores all fields with the same ID", () => {
    expect(writeStudySessions(localStorage, [session])).toBe(true);
    expect(JSON.parse(localStorage.getItem(STUDY_SESSIONS_STORAGE_KEY) ?? "null")).toEqual([session]);
    expect(readStudySessions(localStorage)).toEqual([session]);
  });
  it("calculates dashboard totals from restored sessions", () => {
    const other = { ...session, id: "second", date: "2026-12-11", duration: 90 };
    writeStudySessions(localStorage, [session, other]);
    expect(getStudyTotals(readStudySessions(localStorage), "2026-12-12")).toEqual({ sessionCount: 2, todayMinutes: 45 });
  });
  it("handles empty, malformed and non-array storage safely", () => {
    for (const raw of [null, "", "{broken", "null", "{}", "42", "\"text\""]) expect(parseStoredSessions(raw)).toEqual([]);
  });
  it("preserves valid records while skipping invalid records", () => {
    expect(parseStoredSessions(JSON.stringify([session, null, { ...session, id: "bad", duration: -2 }, { ...session, id: "date", date: "2026-02-30" }, { ...session, id: "empty", subject: " " }]))).toEqual([session]);
  });
  it("avoids duplicate records on both read and write", () => {
    writeStudySessions(localStorage, [session, session]);
    expect(readStudySessions(localStorage)).toEqual([session]);
    expect(parseStoredSessions(JSON.stringify([session, session]))).toEqual([session]);
  });
  it("does not merge separate sessions with identical content but unique IDs", () => {
    const second = { ...session, id: "second" };
    writeStudySessions(localStorage, [session, second]);
    expect(readStudySessions(localStorage)).toEqual([session, second]);
  });
  it("fails safely on storage quota errors without overwriting previous data", () => {
    writeStudySessions(localStorage, [session]);
    expect(writeStudySessions({ setItem: () => { throw new Error("QuotaExceededError"); } }, [session])).toBe(false);
    expect(readStudySessions(localStorage)).toEqual([session]);
  });
  it("rejects invalid sessions before writing", () => {
    writeStudySessions(localStorage, [session]);
    expect(writeStudySessions(localStorage, [{ ...session, duration: 0 }])).toBe(false);
    expect(readStudySessions(localStorage)).toEqual([session]);
  });
});