"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, CheckCircle2, Plus } from "lucide-react";
import AppShell from "@/components/AppShell";
import InlineAddSubjectBox from "@/components/InlineAddSubjectBox";
import ManageSubjectsPanel from "@/components/ManageSubjectsPanel";
import PhotoLightbox from "@/components/PhotoLightbox";
import PhotoThumb from "@/components/PhotoThumb";
import { diffDaysFromToday } from "@/lib/dates";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";

function getGreeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomePage() {
  const { mistakes } = useMistakes();
  const { subjects } = useSubjects();
  const [greeting, setGreeting] = useState("Good morning");
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    setGreeting(getGreeting(new Date().getHours()));
  }, []);

  const activeMistakes = mistakes.filter((m) => m.status === "active");
  const completedCount = mistakes.filter(
    (m) => m.status === "completed",
  ).length;

  const dueTodayCount = activeMistakes.filter(
    (m) => diffDaysFromToday(m.nextReviewDate) === 0,
  ).length;

  const overdueCount = activeMistakes.filter(
    (m) => diffDaysFromToday(m.nextReviewDate) < 0,
  ).length;

  const dueMistakes = activeMistakes
    .map((mistake) => ({
      mistake,
      diffDays: diffDaysFromToday(mistake.nextReviewDate),
    }))
    .filter((entry) => entry.diffDays <= 0)
    .sort((a, b) => a.diffDays - b.diffDays);

  const dueBySubject = subjects.map((subject) => {
    const count = dueMistakes.filter(
      ({ mistake }) => mistake.subjectId === subject.id,
    ).length;
    return { subject, count };
  });

  const addButton = (
    <Link
      href="/add"
      className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-hover"
    >
      Add mistake
    </Link>
  );

  return (
    <AppShell
      title={greeting}
      subtitle="Here is what you need to review today."
      headerAction={addButton}
    >
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr] xl:items-start">
        <div className="w-full min-w-0 space-y-6">
          {/* Stats row */}
          <section
            aria-label="Mistake summary"
            className="grid w-full grid-cols-3 gap-3 sm:gap-4"
          >
            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{dueTodayCount}</p>
              <p className="mt-1 text-xs font-medium text-muted">Due today</p>
            </div>

            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{overdueCount}</p>
              <p className="mt-1 text-xs font-medium text-muted">Overdue</p>
            </div>

            <div className="rounded-[16px] border border-line bg-surface p-3 shadow-card sm:p-4">
              <p className="text-2xl font-bold text-ink">{mistakes.length}</p>
              <p className="mt-1 text-xs font-medium text-muted">
                Total mistakes
              </p>
              {completedCount > 0 && (
                <p className="mt-0.5 text-xs text-muted">
                  {completedCount} completed
                </p>
              )}
            </div>
          </section>

          {/* To review list card */}
          <section className="w-full rounded-[16px] border border-line bg-surface p-4 shadow-card lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold text-ink">To review</h2>
                <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-xs font-semibold text-brand-text">
                  {dueMistakes.length}
                </span>
              </div>

              {dueMistakes.length > 0 ? (
                <Link
                  href="/review"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-4 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-hover"
                >
                  Start review ({dueMistakes.length})
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-[48px] cursor-not-allowed items-center justify-center rounded-[12px] border border-line bg-surface-2 px-4 text-sm font-medium text-muted/70"
                >
                  Start review
                </button>
              )}
            </div>

            {mistakes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <BookOpen
                  className="h-10 w-10 text-brand-text"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-medium text-ink">
                  No mistakes yet. Add your first one.
                </p>
                <Link
                  href="/add"
                  className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  Add mistake
                </Link>
              </div>
            ) : dueMistakes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CheckCircle2
                  className="h-10 w-10 text-success-text"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-medium text-ink">
                  All caught up! Nothing to review today.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {dueMistakes.map(({ mistake, diffDays }) => {
                  const subjectInfo = subjects.find(
                    (s) => s.id === mistake.subjectId,
                  );
                  const overdueDays = Math.abs(diffDays);
                  const dueLabel =
                    diffDays < 0
                      ? `Overdue by ${overdueDays} ${overdueDays === 1 ? "day" : "days"}`
                      : "Due today";

                  return (
                    <li key={mistake.id} className="py-4 first:pt-1 last:pb-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor:
                                subjectInfo?.color ?? "var(--brand)",
                            }}
                          />
                          <span className="truncate text-xs font-semibold text-ink">
                            {subjectInfo?.name ?? mistake.subjectId}
                          </span>
                        </div>

                        <span
                          className={`shrink-0 text-xs font-semibold ${
                            diffDays < 0 ? "text-warn-text" : "text-brand-text"
                          }`}
                        >
                          {dueLabel}
                        </span>
                      </div>

                      <div className="mt-2 flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm text-ink">
                            {mistake.text}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {mistake.reason && (
                              <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-ink">
                                {mistake.reason}
                              </span>
                            )}
                            <span className="text-xs text-muted">
                              Review {mistake.planGap} for{" "}
                              {mistake.planDuration}
                            </span>
                          </div>
                        </div>

                        {mistake.photoPath && (
                          <PhotoThumb
                            path={mistake.photoPath}
                            size={48}
                            rounded="rounded-[8px]"
                            onOpen={(url) => setLightboxUrl(url)}
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* By subject card */}
        <section className="w-full min-w-0 rounded-[16px] border border-line bg-surface p-4 shadow-card lg:p-6 xl:sticky xl:top-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">By subject</h2>
            <button
              type="button"
              onClick={() => setIsManageOpen(true)}
              className="inline-flex min-h-[48px] cursor-pointer items-center px-2 text-sm font-medium text-brand-text hover:text-brand-hover"
            >
              Manage
            </button>
          </div>

          {subjects.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No subjects yet</p>
          ) : (
            <ul className="mt-1 max-h-[360px] divide-y divide-line overflow-y-auto pr-1">
              {dueBySubject.map(({ subject, count }) => (
                <li
                  key={subject.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: subject.color }}
                    />
                    <span className="truncate text-sm font-medium text-ink">
                      {subject.name}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 text-sm font-medium ${
                      count === 0 ? "text-muted" : "text-ink"
                    }`}
                  >
                    {count} due
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3">
            {isAddingSubject ? (
              <InlineAddSubjectBox
                onAdded={() => setIsAddingSubject(false)}
                onCancel={() => setIsAddingSubject(false)}
              />
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.1 }}
                onClick={() => setIsAddingSubject(true)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-brand-text bg-app px-4 text-sm font-medium text-brand-text transition-colors hover:bg-brand-tint"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add subject</span>
              </motion.button>
            )}
          </div>
        </section>
      </div>

      <ManageSubjectsPanel
        isOpen={isManageOpen}
        onClose={() => setIsManageOpen(false)}
      />

      <PhotoLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />

      {/* Phone (< 640px) floating "+" button */}
      <Link
        href="/add"
        aria-label="Add mistake"
        className="fixed right-4 bottom-[80px] z-20 flex h-[56px] w-[56px] items-center justify-center rounded-full bg-brand text-white shadow-card transition-colors hover:bg-brand-hover sm:hidden"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </Link>
    </AppShell>
  );
}
