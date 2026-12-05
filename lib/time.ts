export const MILESTONES = [1, 3, 7, 14, 30, 40, 60, 90, 180, 365] as const;

function getLocalDateTime(
  date: Date,
  timeZone?: string,
): { year: number; month: number; day: number; hour: number } {
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  };
  if (timeZone) options.timeZone = timeZone;

  const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(date);
  function value(type: Intl.DateTimeFormatPartTypes): number {
    const part = parts.find((item) => item.type === type);
    if (!part) throw new Error(`Missing ${type} date part`);
    return Number(part.value);
  }

  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
  };
}

function formatDateParts(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getHour(date: Date, timeZone?: string): number {
  return getLocalDateTime(date, timeZone).hour;
}

export function getCheckInDay(date: Date, timeZone?: string): string {
  const { year, month, day, hour } = getLocalDateTime(date, timeZone);
  const checkInDate = new Date(
    Date.UTC(year, month - 1, day - (hour < 4 ? 1 : 0)),
  );
  return formatDateParts(
    checkInDate.getUTCFullYear(),
    checkInDate.getUTCMonth() + 1,
    checkInDate.getUTCDate(),
  );
}

export function formatLocalDate(date: Date, timeZone?: string): string {
  const { year, month, day } = getLocalDateTime(date, timeZone);
  return formatDateParts(year, month, day);
}

export function shiftLocalDate(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return formatDateParts(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth() + 1,
    shifted.getUTCDate(),
  );
}

export function isIntentionAvailable(date: Date, timeZone?: string): boolean {
  const hour = getHour(date, timeZone);
  return hour < 20;
}

export function isEveningCheckInAvailable(
  date: Date,
  timeZone?: string,
): boolean {
  const hour = getHour(date, timeZone);
  return hour >= 20 || hour < 4;
}

export function isLateNight(date: Date, timeZone?: string): boolean {
  const hour = getHour(date, timeZone);
  return hour >= 23 || hour < 4;
}

export function getStreakDays(now: Date, start: Date): number {
  const elapsed = now.getTime() - start.getTime();
  return Math.max(0, Math.floor(elapsed / 86_400_000));
}

export function getLiveDuration(now: Date, start: Date) {
  const elapsed = Math.max(0, now.getTime() - start.getTime());
  const totalSeconds = Math.floor(elapsed / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
  };
}

export function getMilestoneProgress(days: number) {
  const next =
    MILESTONES.find((day) => day > days) ?? MILESTONES[MILESTONES.length - 1];
  const previousIndex = MILESTONES.findIndex((day) => day === next);
  const previous = previousIndex <= 0 ? 0 : MILESTONES[previousIndex - 1];
  const progress =
    next === previous ? 1 : (days - previous) / (next - previous);
  return {
    previous,
    next,
    progress: Math.min(1, Math.max(0, progress)),
    toGo: Math.max(0, next - days),
  };
}

export function getDangerTimeSlot(
  date: Date,
  timeZone?: string,
): "Morning" | "Afternoon" | "Evening" | "Night" {
  const hour = getHour(date, timeZone);
  if (hour >= 5 && hour < 12) return "Morning";
  if (hour >= 12 && hour < 17) return "Afternoon";
  if (hour >= 17 && hour < 22) return "Evening";
  return "Night";
}
