import type { Mistake, ReviewDuration, ReviewGap } from "@/lib/types";

const MS_PER_DAY = 86_400_000;

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDaysToDateKey(
  days: number,
  fromDate: Date = new Date(),
): string {
  const target = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate() + days,
  );
  return toLocalDateKey(target);
}

export function addCalendarMonthsToDateKey(
  months: number,
  fromDate: Date = new Date(),
): string {
  const targetMonth = fromDate.getMonth() + months;
  const candidate = new Date(
    fromDate.getFullYear(),
    targetMonth,
    fromDate.getDate(),
  );
  if (candidate.getDate() !== fromDate.getDate()) {
    return toLocalDateKey(
      new Date(fromDate.getFullYear(), targetMonth + 1, 0),
    );
  }
  return toLocalDateKey(candidate);
}

export function calculatePlanEndDateKey(
  createdAt: Date,
  duration: ReviewDuration,
): string {
  switch (duration) {
    case "7 days":
      return addDaysToDateKey(7, createdAt);
    case "14 days":
      return addDaysToDateKey(14, createdAt);
    case "1 month":
      return addCalendarMonthsToDateKey(1, createdAt);
    case "3 months":
      return addCalendarMonthsToDateKey(3, createdAt);
  }
}

export function diffDaysFromToday(
  dateKey: string,
  today: Date = new Date(),
): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return Math.round((targetUtc - todayUtc) / MS_PER_DAY);
}

export function gapToDays(gap: ReviewGap): number {
  switch (gap) {
    case "every 1 day":
      return 1;
    case "every 2 days":
      return 2;
    case "every 3 days":
      return 3;
    case "every 7 days":
      return 7;
  }
}

export function dbToGap(days: number): ReviewGap {
  switch (days) {
    case 1:
      return "every 1 day";
    case 2:
      return "every 2 days";
    case 3:
      return "every 3 days";
    case 7:
      return "every 7 days";
    default:
      return "every 3 days";
  }
}

export function durationToDb(duration: ReviewDuration): {
  value: number;
  unit: "days" | "months";
} {
  switch (duration) {
    case "7 days":
      return { value: 7, unit: "days" };
    case "14 days":
      return { value: 14, unit: "days" };
    case "1 month":
      return { value: 1, unit: "months" };
    case "3 months":
      return { value: 3, unit: "months" };
  }
}

export function dbToDuration(value: number, unit: string): ReviewDuration {
  if (unit === "days") {
    if (value === 7) return "7 days";
    if (value === 14) return "14 days";
    return value <= 7 ? "7 days" : "14 days";
  }
  if (value === 1) return "1 month";
  if (value === 3) return "3 months";
  return value >= 3 ? "3 months" : "1 month";
}

export function previewGotItOutcome(
  mistake: Pick<Mistake, "planGap" | "planEndDate">,
  today: Date = new Date(),
): { completes: boolean; gapDays: number; nextDateKey: string } {
  const gapDays = gapToDays(mistake.planGap);
  const nextDateKey = addDaysToDateKey(gapDays, today);
  const completes = nextDateKey > mistake.planEndDate;
  return { completes, gapDays, nextDateKey };
}

export function formatDateKey(dateKey: string): string {
  const date = parseLocalDateKey(dateKey);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatShortDateKey(dateKey: string): string {
  const date = parseLocalDateKey(dateKey);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function getWeekStartDateKey(date: Date): string {
  const daysSinceMonday = (date.getDay() + 6) % 7;
  const monday = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - daysSinceMonday,
  );
  return toLocalDateKey(monday);
}

export function getPlanInfo(
  mistake: Pick<Mistake, "createdAt" | "planEndDate">,
  today: Date = new Date(),
): { totalDays: number; dayNumber: number; daysLeft: number } {
  const createdParsed = new Date(mistake.createdAt);
  const createdBase = Number.isNaN(createdParsed.getTime())
    ? today
    : createdParsed;
  const createdUtc = Date.UTC(
    createdBase.getFullYear(),
    createdBase.getMonth(),
    createdBase.getDate(),
  );

  const endDate = parseLocalDateKey(mistake.planEndDate);
  const endUtc = Date.UTC(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate(),
  );

  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const rawTotalDays = Math.round((endUtc - createdUtc) / MS_PER_DAY);
  const totalDays = Math.max(1, rawTotalDays);
  const daysSinceCreated = Math.round((todayUtc - createdUtc) / MS_PER_DAY);
  const dayNumber = Math.min(totalDays, Math.max(1, daysSinceCreated + 1));
  const daysLeft = Math.max(0, Math.round((endUtc - todayUtc) / MS_PER_DAY));

  return { totalDays, dayNumber, daysLeft };
}
