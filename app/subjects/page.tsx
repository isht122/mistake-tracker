"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Settings2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import ManageSubjectsPanel from "@/components/ManageSubjectsPanel";
import { diffDaysFromToday } from "@/lib/dates";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";

export default function SubjectsPage() {
  const { subjects } = useSubjects();
  const { mistakes } = useMistakes();

  const [ready, setReady] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  const manageHeaderButton = (
    <button
      type="button"
      onClick={() => setIsManageOpen(true)}
      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[12px] px-2 text-sm font-semibold text-brand-text hover:text-brand-hover"
    >
      <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>Manage subjects</span>
    </button>
  );

  return (
    <AppShell
      title="Subjects"
      subtitle="All your subjects and mistakes in one place."
      headerAction={manageHeaderButton}
    >
      {subjects.length > 0 && (
        <div className="mb-4 flex justify-end sm:hidden">
          {manageHeaderButton}
        </div>
      )}

      {subjects.length === 0 ? (
        <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-line bg-surface p-8 text-center shadow-card sm:p-12">
          <p className="text-base font-medium text-ink">No subjects yet.</p>
          <button
            type="button"
            onClick={() => setIsManageOpen(true)}
            className="mt-4 inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Manage subjects
          </button>
        </section>
      ) : (
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 2xl:grid-cols-4">
          {subjects.map((subject) => {
            const subjectMistakes = mistakes.filter(
              (m) => m.subjectId === subject.id,
            );
            const totalCount = subjectMistakes.length;
            const dueCount = ready
              ? subjectMistakes.filter(
                  (m) =>
                    m.status === "active" &&
                    diffDaysFromToday(m.nextReviewDate) <= 0,
                ).length
              : 0;
            const completedCount = subjectMistakes.filter(
              (m) => m.status === "completed",
            ).length;

            return (
              <Link
                key={subject.id}
                href={`/subjects/${subject.id}`}
                className="block w-full min-w-0"
              >
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.1 }}
                  className="flex min-h-[112px] w-full overflow-hidden rounded-[16px] border border-line bg-surface shadow-card transition-all hover:border-brand-text/50"
                >
                  <span
                    aria-hidden="true"
                    className="w-[6px] shrink-0"
                    style={{ backgroundColor: subject.color }}
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between p-4">
                    <h2 className="truncate text-base font-semibold text-ink">
                      {subject.name}
                    </h2>

                    <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-bold text-ink">
                          {totalCount}
                        </span>
                        <span className="text-xs font-medium text-muted">
                          mistakes
                        </span>
                      </div>

                      {(dueCount > 0 || completedCount > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {dueCount > 0 && (
                            <span className="rounded-full bg-warn-tint px-2.5 py-0.5 text-xs font-semibold text-warn-ink">
                              {dueCount} due
                            </span>
                          )}
                          {completedCount > 0 && (
                            <span className="rounded-full bg-success-tint px-2.5 py-0.5 text-xs font-semibold text-success-text">
                              {completedCount} completed
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </div>
      )}

      <ManageSubjectsPanel
        isOpen={isManageOpen}
        onClose={() => setIsManageOpen(false)}
      />
    </AppShell>
  );
}
