import type { Mistake, ReviewDuration, ReviewGap } from "@/lib/types";

const MS_PER_DAY = 86_400_000;

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
