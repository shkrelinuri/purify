import { describe, expect, it } from "vitest";
import {
  getCheckInDay,
  getDangerTimeSlot,
  getHour,
  getMilestoneProgress,
  getStreakDays,
  isEveningCheckInAvailable,
  isIntentionAvailable,
  isLateNight,
  shiftLocalDate,
} from "./time";

describe("Purity time rules", () => {
  it("uses the previous date for check-ins from 00:00 through 03:59", () => {
    expect(getCheckInDay(new Date(2026, 11, 4, 0, 0))).toBe("2026-12-03");
    expect(getCheckInDay(new Date(2026, 11, 4, 3, 59))).toBe("2026-12-03");
    expect(getCheckInDay(new Date(2026, 11, 4, 4, 0))).toBe("2026-12-04");
  });

  it("allows intentions until 19:59", () => {
    expect(isIntentionAvailable(new Date(2026, 0, 1, 19, 59))).toBe(true);
    expect(isIntentionAvailable(new Date(2026, 0, 1, 20, 0))).toBe(false);
  });

  it("allows evening check-ins from 20:00 through 03:59", () => {
    expect(isEveningCheckInAvailable(new Date(2026, 0, 1, 20, 0))).toBe(true);
    expect(isEveningCheckInAvailable(new Date(2026, 0, 1, 23, 59))).toBe(true);
    expect(isEveningCheckInAvailable(new Date(2026, 0, 2, 0, 0))).toBe(true);
    expect(isEveningCheckInAvailable(new Date(2026, 0, 2, 3, 59))).toBe(true);
    expect(isEveningCheckInAvailable(new Date(2026, 0, 2, 4, 0))).toBe(false);
  });

  it("shows the late-night banner from 23:00 through 03:59", () => {
    expect(isLateNight(new Date(2026, 0, 1, 23, 0))).toBe(true);
    expect(isLateNight(new Date(2026, 0, 2, 0, 0))).toBe(true);
    expect(isLateNight(new Date(2026, 0, 2, 3, 59))).toBe(true);
    expect(isLateNight(new Date(2026, 0, 2, 4, 0))).toBe(false);
  });

  it("calculates streak whole 24-hour periods and ignores partial days", () => {
    const start = new Date(2026, 0, 1, 12, 0);
    expect(getStreakDays(new Date(2026, 0, 2, 11, 59), start)).toBe(0);
    expect(getStreakDays(new Date(2026, 0, 2, 12, 0), start)).toBe(1);
    expect(getStreakDays(new Date(2025, 11, 31, 12, 0), start)).toBe(0);
  });

  it("uses the supplied IANA timezone for check-in dates", () => {
    const instant = new Date("2026-12-05T08:30:00Z");
    expect(getCheckInDay(instant, "America/New_York")).toBe("2026-12-04");
    expect(getCheckInDay(instant, "Pacific/Auckland")).toBe("2026-12-05");
  });

  it("handles the real spring-forward transition in New York", () => {
    const beforeJump = new Date("2026-03-08T06:59:00Z");
    const afterJump = new Date("2026-03-08T07:00:00Z");
    const afterCheckInWindow = new Date("2026-03-08T08:00:00Z");

    expect(getHour(beforeJump, "America/New_York")).toBe(1);
    expect(getHour(afterJump, "America/New_York")).toBe(3);
    expect(getCheckInDay(afterJump, "America/New_York")).toBe("2026-03-07");
    expect(isLateNight(afterJump, "America/New_York")).toBe(true);
    expect(getCheckInDay(afterCheckInWindow, "America/New_York")).toBe(
      "2026-03-08",
    );
    expect(isLateNight(afterCheckInWindow, "America/New_York")).toBe(false);
  });

  it("handles both occurrences of the real fall-back hour", () => {
    const firstOneThirty = new Date("2026-11-01T05:30:00Z");
    const secondOneThirty = new Date("2026-11-01T06:30:00Z");

    expect(getHour(firstOneThirty, "America/New_York")).toBe(1);
    expect(getHour(secondOneThirty, "America/New_York")).toBe(1);
    expect(getCheckInDay(firstOneThirty, "America/New_York")).toBe(
      "2026-10-31",
    );
    expect(getCheckInDay(secondOneThirty, "America/New_York")).toBe(
      "2026-10-31",
    );
  });

  it("counts elapsed 24-hour streak periods across a 23-hour DST day", () => {
    const start = new Date("2026-03-07T17:00:00Z");
    const nextLocalNoon = new Date("2026-03-08T16:00:00Z");
    const elapsedTwentyFourHours = new Date("2026-03-08T17:00:00Z");

    expect(getStreakDays(nextLocalNoon, start)).toBe(0);
    expect(getStreakDays(elapsedTwentyFourHours, start)).toBe(1);
  });

  it("shifts local calendar dates across month and year boundaries", () => {
    expect(shiftLocalDate("2026-01-01", -1)).toBe("2025-12-31");
    expect(shiftLocalDate("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("maps danger times to the four required slots", () => {
    expect(getDangerTimeSlot(new Date(2026, 0, 1, 5, 0))).toBe("Morning");
    expect(getDangerTimeSlot(new Date(2026, 0, 1, 12, 0))).toBe("Afternoon");
    expect(getDangerTimeSlot(new Date(2026, 0, 1, 17, 0))).toBe("Evening");
    expect(getDangerTimeSlot(new Date(2026, 0, 1, 22, 0))).toBe("Night");
  });

  it("moves ring progress between milestones", () => {
    expect(getMilestoneProgress(0)).toMatchObject({
      previous: 0,
      next: 1,
      toGo: 1,
    });
    expect(getMilestoneProgress(1)).toMatchObject({
      previous: 1,
      next: 3,
      toGo: 2,
    });
    expect(getMilestoneProgress(365).next).toBe(365);
  });
});
