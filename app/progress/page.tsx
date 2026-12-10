"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, BarChart3, Lightbulb } from "lucide-react";
import AppShell from "@/components/AppShell";
import {
  diffDaysFromToday,
  formatShortDateKey,
  getWeekStartDateKey,
  toLocalDateKey,
} from "@/lib/dates";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";
import { MISTAKE_REASONS, type MistakeReason } from "@/lib/types";

const REASON_TIPS: Record<MistakeReason, string> = {
  "Silly mistake": "Slow down and re-read your answer before you finish.",
  "Concept not clear":
    "Go back to the concept first, then try similar questions.",
  "Calculation error":
    "Write every step and double-check the arithmetic.",
  "Misread question":
    "Underline the key words in the question before you start.",
};

const WEEKS_TO_SHOW = 8;
const MAX_WEEK_BAR_HEIGHT = 116;

export default function ProgressPage() {
  const { mistakes } = useMistakes();
  const { subjects } = useSubjects();
  const shouldReduceMotion = useReducedMotion();

  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const totalMistakes = mistakes.length;
  const completedCount = mistakes.filter(
    (m) => m.status === "completed",
  ).length;
  const completedPercent =
    totalMistakes > 0 ? Math.round((completedCount / totalMistakes) * 100) : 0;

  const dueNowCount = today
    ? mistakes.filter(
        (m) =>
          m.status === "active" &&
          diffDaysFromToday(m.nextReviewDate, today) <= 0,
      ).length
    : 0;

  const reviewsDoneCount = mistakes.reduce((sum, m) => sum + m.reviewCount, 0);

  // B) By subject (only subjects with at least 1 mistake, sorted by active desc)
  const subjectRows = subjects
    .map((subject) => {
      const subjectMistakes = mistakes.filter(
        (m) => m.subjectId === subject.id,
      );
      const total = subjectMistakes.length;
      const active = subjectMistakes.filter((m) => m.status === "active").length;
      const completed = total - active;
      return { subject, total, active, completed };
    })
    .filter((row) => row.total > 0)
    .sort((a, b) => b.active - a.active || b.total - a.total);

  const maxSubjectTotal = Math.max(...subjectRows.map((r) => r.total), 1);
  const topSubjectRow = subjectRows[0];
  const secondSubjectRow = subjectRows[1];
  const needsMostAttention =
    subjectRows.length >= 2 &&
    topSubjectRow &&
    secondSubjectRow &&
    topSubjectRow.active > secondSubjectRow.active
      ? topSubjectRow
      : null;

  // C) Why mistakes happen (four reasons + No reason, hide 0s, sorted desc)
  const reasonRows = [
    ...MISTAKE_REASONS.map((reason) => {
      const count = mistakes.filter((m) => m.reason === reason).length;
      return {
        key: reason,
        label: reason,
        isRealReason: true as const,
        count,
        percent:
          totalMistakes > 0 ? Math.round((count / totalMistakes) * 100) : 0,
      };
    }),
    (() => {
      const count = mistakes.filter((m) => !m.reason).length;
      return {
        key: "no-reason",
        label: "No reason" as const,
        isRealReason: false as const,
        count,
        percent:
          totalMistakes > 0 ? Math.round((count / totalMistakes) * 100) : 0,
      };
    })(),
  ]
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  const topReasonRow = reasonRows[0];
  const reasonTip =
    totalMistakes >= 3 && topReasonRow && topReasonRow.isRealReason
      ? `Most of your mistakes are ${topReasonRow.label} (${topReasonRow.percent}%). ${REASON_TIPS[topReasonRow.label]}`
      : null;

  // D) Added per week (last 8 weeks, Monday-based local dates)
  const weeklyData = (() => {
    if (!today) return [];

    const daysSinceMonday = (today.getDay() + 6) % 7;
    const currentWeekMonday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - daysSinceMonday,
    );

    const weekCounts = new Map<string, number>();
    for (const mistake of mistakes) {
      const createdDate = new Date(mistake.createdAt);
      if (Number.isNaN(createdDate.getTime())) continue;
      const weekKey = getWeekStartDateKey(createdDate);
      weekCounts.set(weekKey, (weekCounts.get(weekKey) ?? 0) + 1);
    }

    const weeks: Array<{
      weekKey: string;
      label: string;
      count: number;
      isCurrent: boolean;
    }> = [];

    for (let offset = -(WEEKS_TO_SHOW - 1); offset <= 0; offset += 1) {
      const monday = new Date(
        currentWeekMonday.getFullYear(),
        currentWeekMonday.getMonth(),
        currentWeekMonday.getDate() + offset * 7,
      );
      const weekKey = toLocalDateKey(monday);
      weeks.push({
        weekKey,
        label: formatShortDateKey(weekKey),
        count: weekCounts.get(weekKey) ?? 0,
        isCurrent: offset === 0,
      });
    }

    return weeks;
  })();

  const maxWeekCount = Math.max(...weeklyData.map((w) => w.count), 1);
  const weeklyTotal = weeklyData.reduce((sum, w) => sum + w.count, 0);

  return (
    <AppShell title="Progress" subtitle="See how you are improving.">
      {!today ? (
        <div className="w-full space-y-6">
          <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 animate-pulse rounded-[16px] border border-line bg-surface p-4 shadow-card"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-[16px] border border-line bg-surface shadow-card" />
        </div>
      ) : totalMistakes === 0 ? (
        <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-line bg-surface p-8 text-center shadow-card sm:p-12">
          <BarChart3
            className="h-10 w-10 text-brand-text"
            aria-hidden="true"
          />
          <p className="mt-3 text-base font-medium text-ink">
            No data yet. Add your first mistake to see your progress.
          </p>
          <Link
            href="/add"
            className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Add mistake
          </Link>
        </section>
      ) : (
        <div className="w-full space-y-6">
          {/* A) Summary cards */}
          <section
            aria-label="Progress summary"
            className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
          >
            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{totalMistakes}</p>
              <p className="mt-1 text-xs font-medium text-muted">
                Total mistakes
              </p>
            </div>

            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{completedCount}</p>
              <p className="mt-1 text-xs font-medium text-muted">Completed</p>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-2">
                <motion.div
                  initial={
                    shouldReduceMotion
                      ? { width: `${completedPercent}%` }
                      : { width: "0%" }
                  }
                  animate={{ width: `${completedPercent}%` }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { duration: 0.5, ease: "easeOut" }
                  }
                  className="h-full rounded-full bg-brand"
                />
              </div>
              <p className="mt-1.5 text-xs text-muted">
                {completedCount} of {totalMistakes} completed ({completedPercent}
                %)
              </p>
            </div>

            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{dueNowCount}</p>
              <p className="mt-1 text-xs font-medium text-muted">Due now</p>
            </div>

            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{reviewsDoneCount}</p>
              <p className="mt-1 text-xs font-medium text-muted">
                Reviews done
              </p>
            </div>
          </section>

          {/* Main grid: below 1024px (1 col: By subject, Why mistakes happen, Added per week); 1024px+ (2 cols 3fr/2fr) */}
          <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr] lg:grid-rows-[auto_auto] lg:items-start">
            {/* B) By subject */}
            <section className="w-full min-w-0 rounded-[16px] border border-line bg-surface p-4 shadow-card lg:col-start-1 lg:row-start-1 lg:p-6">
              <h2 className="text-lg font-semibold text-ink">By subject</h2>

              {needsMostAttention && (
                <div className="mt-3 flex items-start gap-2.5 rounded-[12px] bg-warn-tint px-3.5 py-2.5 text-sm font-medium text-warn-ink">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Needs most attention: {needsMostAttention.subject.name} (
                    {needsMostAttention.active}{" "}
                    {needsMostAttention.active === 1
                      ? "active mistake"
                      : "active mistakes"}
                    )
                  </span>
                </div>
              )}

              <ul className="mt-4 space-y-3">
                {subjectRows.map((row) => {
                  const barPercent = (row.total / maxSubjectTotal) * 100;
                  const activePercent = (row.active / row.total) * 100;
                  const completedPartPercent =
                    (row.completed / row.total) * 100;

                  return (
                    <li key={row.subject.id}>
                      <Link
                        href={`/subjects/${row.subject.id}`}
                        className="block rounded-[12px] border border-transparent p-2.5 transition-colors hover:border-line hover:bg-app focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full"
                              style={{ backgroundColor: row.subject.color }}
                              aria-hidden="true"
                            />
                            <span className="truncate text-sm font-medium text-ink">
                              {row.subject.name}
                            </span>
                          </span>

                          <span className="shrink-0 text-xs text-muted">
                            {row.active} active · {row.completed} completed
                          </span>
                        </div>

                        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                          <motion.div
                            initial={
                              shouldReduceMotion
                                ? { width: `${barPercent}%` }
                                : { width: "0%" }
                            }
                            animate={{ width: `${barPercent}%` }}
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { duration: 0.5, ease: "easeOut" }
                            }
                            className="flex h-full overflow-hidden rounded-full"
                          >
                            {row.active > 0 && (
                              <span
                                style={{
                                  width: `${activePercent}%`,
                                  backgroundColor: row.subject.color,
                                }}
                                className="h-full"
                              />
                            )}
                            {row.completed > 0 && (
                              <span
                                style={{ width: `${completedPartPercent}%` }}
                                className="h-full bg-success-text"
                              />
                            )}
                          </motion.div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* C) Why mistakes happen */}
            <section className="w-full min-w-0 rounded-[16px] border border-line bg-surface p-4 shadow-card lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-6">
              <h2 className="text-lg font-semibold text-ink">
                Why mistakes happen
              </h2>

              {reasonTip && (
                <div className="mt-3 flex items-start gap-2.5 rounded-[12px] bg-brand-tint p-3.5 text-sm leading-relaxed text-ink">
                  <Lightbulb
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-text"
                    aria-hidden="true"
                  />
                  <span>{reasonTip}</span>
                </div>
              )}

              <ul className="mt-4 space-y-4">
                {reasonRows.map((row) => (
                  <li key={row.key}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-medium text-ink">
                        {row.label}
                      </span>
                      <span className="shrink-0 text-xs text-muted tabular-nums">
                        {row.count} ({row.percent}%)
                      </span>
                    </div>

                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                      <motion.div
                        initial={
                          shouldReduceMotion
                            ? { width: `${row.percent}%` }
                            : { width: "0%" }
                        }
                        animate={{ width: `${row.percent}%` }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { duration: 0.5, ease: "easeOut" }
                        }
                        className="h-full rounded-full bg-brand"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* D) Added per week */}
            <section className="w-full min-w-0 rounded-[16px] border border-line bg-surface p-4 shadow-card lg:col-start-1 lg:row-start-2 lg:p-6">
              <h2 className="text-lg font-semibold text-ink">Added per week</h2>

              <div
                role="img"
                aria-label={`Mistakes added per week over the last 8 weeks: ${weeklyTotal} ${
                  weeklyTotal === 1 ? "mistake" : "mistakes"
                } total`}
                className="mt-5 grid w-full grid-cols-8 gap-1.5 sm:gap-3"
              >
                {weeklyData.map((week, index) => {
                  const targetHeight =
                    week.count === 0
                      ? 0
                      : Math.max(
                          10,
                          Math.round(
                            (week.count / maxWeekCount) * MAX_WEEK_BAR_HEIGHT,
                          ),
                        );

                  const barAriaLabel = `Week of ${week.label}: ${week.count} ${
                    week.count === 1 ? "mistake" : "mistakes"
                  }`;

                  return (
                    <div
                      key={week.weekKey}
                      className="flex min-w-0 flex-col items-center"
                    >
                      <div className="flex h-[144px] w-full flex-col items-center justify-end gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`text-xs font-semibold tabular-nums ${
                            week.count > 0 ? "text-ink" : "text-muted"
                          }`}
                        >
                          {week.count}
                        </span>

                        {week.count === 0 ? (
                          <div
                            aria-label={barAriaLabel}
                            className="h-[2px] w-full rounded-full bg-line"
                          />
                        ) : (
                          <motion.div
                            aria-label={barAriaLabel}
                            initial={
                              shouldReduceMotion
                                ? { height: targetHeight }
                                : { height: 0 }
                            }
                            animate={{ height: targetHeight }}
                            transition={
                              shouldReduceMotion
                                ? { duration: 0 }
                                : { duration: 0.5, ease: "easeOut" }
                            }
                            className={`w-full max-w-[36px] rounded-t-[8px] ${
                              week.isCurrent ? "bg-brand" : "bg-brand/60"
                            }`}
                          />
                        )}
                      </div>

                      <span
                        aria-hidden="true"
                        className={`mt-2 w-full text-center text-[11px] whitespace-nowrap text-muted sm:text-xs ${
                          index % 2 === 1 ? "block" : "hidden sm:block"
                        }`}
                      >
                        {week.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
