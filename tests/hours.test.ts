import { describe, expect, it } from "vitest";
import { addDays, getOpenStatus, toZoned, upcomingClosures, weekdayOf } from "@/content/hours";
import type { WeeklyHours } from "@/content/schema";

const empty: WeeklyHours = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };

/** Build an instant from an Italian wall-clock time (winter, UTC+1). */
const rome = (iso: string) => new Date(`${iso}+01:00`);

describe("calendar helpers", () => {
  it("adds days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("knows the weekday of a date", () => {
    expect(weekdayOf("2026-12-01")).toBe("tue");
    expect(weekdayOf("2026-12-06")).toBe("sun");
  });
  it("converts instants to Rome wall-clock time, DST included", () => {
    expect(toZoned(new Date("2026-12-01T23:30:00Z"))).toMatchObject({ date: "2026-12-02", minutes: 30 });
    expect(toZoned(new Date("2026-07-01T22:30:00Z"))).toMatchObject({ date: "2026-07-02", minutes: 30 });
  });
});

describe("getOpenStatus", () => {
  const hours: WeeklyHours = {
    ...empty,
    tue: [
      { from: "12:00", to: "14:30" },
      { from: "19:00", to: "01:00" },
    ],
    wed: [{ from: "19:00", to: "23:00" }],
  };

  it("is open inside a range and reports when it closes", () => {
    expect(getOpenStatus(hours, [], rome("2026-12-01T13:00:00"))).toEqual({ open: true, closesAt: "14:30" });
  });

  it("is closed between ranges and finds the next opening the same day", () => {
    const status = getOpenStatus(hours, [], rome("2026-12-01T16:00:00"));
    expect(status).toMatchObject({ open: false, next: { date: "2026-12-01", time: "19:00" } });
  });

  it("treats the end of a range as closed", () => {
    expect(getOpenStatus(hours, [], rome("2026-12-01T14:30:00")).open).toBe(false);
  });

  it("handles ranges that cross midnight", () => {
    expect(getOpenStatus(hours, [], rome("2026-12-01T23:30:00"))).toEqual({ open: true, closesAt: "01:00" });
    // Wednesday 00:30 is still Tuesday night
    expect(getOpenStatus(hours, [], rome("2026-12-02T00:30:00"))).toEqual({ open: true, closesAt: "01:00" });
    expect(getOpenStatus(hours, [], rome("2026-12-02T01:00:00")).open).toBe(false);
  });

  it("skips closed days when looking for the next opening", () => {
    const status = getOpenStatus(hours, [], rome("2026-12-03T10:00:00")); // Thursday
    expect(status).toMatchObject({ open: false, next: { date: "2026-12-08", weekday: "tue", time: "12:00" } });
  });

  it("honours special closures, including the after-midnight tail", () => {
    const closures = [{ id: "x", from: "2026-12-01", to: "2026-12-01" }];
    const status = getOpenStatus(hours, closures, rome("2026-12-01T13:00:00"));
    expect(status).toMatchObject({ open: false, closure: { id: "x" }, next: { date: "2026-12-02", time: "19:00" } });
    expect(getOpenStatus(hours, closures, rome("2026-12-02T00:30:00")).open).toBe(false);
  });

  it("looks past long closures", () => {
    const closures = [{ id: "lavori", from: "2026-12-01", to: "2026-12-31" }];
    const status = getOpenStatus(hours, closures, rome("2026-12-01T13:00:00"));
    expect(status).toMatchObject({ open: false, next: { date: "2027-01-05" } });
  });

  it("supports ranges ending at 24:00", () => {
    const allDay: WeeklyHours = { ...empty, sat: [{ from: "00:00", to: "24:00" }] };
    expect(getOpenStatus(allDay, [], rome("2026-12-05T23:59:00")).open).toBe(true);
  });

  it("has no next opening when the business never opens", () => {
    expect(getOpenStatus(empty, [], rome("2026-12-01T13:00:00"))).toEqual({
      open: false,
      closure: undefined,
      next: undefined,
    });
  });
});

describe("upcomingClosures", () => {
  const closures = [
    { id: "past", from: "2026-11-01", to: "2026-11-03" },
    { id: "now", from: "2026-11-30", to: "2026-12-02" },
    { id: "soon", from: "2026-12-15", to: "2026-12-16" },
    { id: "far", from: "2027-03-01", to: "2027-03-02" },
  ];
  it("keeps running and near closures, sorted", () => {
    expect(upcomingClosures(closures, rome("2026-12-01T10:00:00")).map((c) => c.id)).toEqual(["now", "soon"]);
  });
});
