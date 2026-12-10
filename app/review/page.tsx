"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, CheckCircle2, Loader2, PartyPopper } from "lucide-react";
import AppShell from "@/components/AppShell";
import PhotoLightbox from "@/components/PhotoLightbox";
import PhotoThumb from "@/components/PhotoThumb";
import {
  diffDaysFromToday,
  formatDateKey,
  previewGotItOutcome,
} from "@/lib/dates";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";
import type { ReviewResult } from "@/lib/types";

interface QueueSnapshotItem {
  id: string;
  diffDays: number;
}

export default function ReviewPage() {
  const { mistakes, reviewMistake } = useMistakes();
  const { subjects } = useSubjects();

  const [ready, setReady] = useState(false);
  const [queueItems, setQueueItems] = useState<QueueSnapshotItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [savingResult, setSavingResult] = useState<ReviewResult | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [gotItCount, setGotItCount] = useState(0);
  const [stillConfusedCount, setStillConfusedCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const snapshot = mistakes
      .filter((m) => m.status === "active")
      .map((mistake) => ({
        id: mistake.id,
        diffDays: diffDaysFromToday(mistake.nextReviewDate),
      }))
      .filter((entry) => entry.diffDays <= 0)
      .sort((a, b) => a.diffDays - b.diffDays);

    setQueueItems(snapshot);
    setReady(true);

    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
    // Snapshot only once when opening the Review screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentItem = queueItems[currentIndex];
  const currentMistake = currentItem
    ? mistakes.find((m) => m.id === currentItem.id)
    : undefined;

  useEffect(() => {
    if (!ready) return;
    if (currentIndex < queueItems.length && !currentMistake) {
      setRevealed(false);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [ready, currentIndex, queueItems.length, currentMistake]);

  async function handleAnswer(result: ReviewResult) {
    if (!currentMistake || savingResult !== null || isTransitioning) return;
    if (currentMistake.correctAnswer && !revealed) return;

    setSavingResult(result);
    setSaveError(null);

    const response = await reviewMistake(currentMistake.id, result);
    setSavingResult(null);

    if (!response.ok) {
      setSaveError(response.message);
      return;
    }

    setIsTransitioning(true);

    if (result === "got_it") {
      setGotItCount((prev) => prev + 1);
      if (response.outcome.outcome === "completed") {
        setCompletedCount((prev) => prev + 1);
      }
    } else {
      setStillConfusedCount((prev) => prev + 1);
    }

    setRevealed(false);
    setCurrentIndex((prev) => prev + 1);

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
    }, 250);
  }

  return (
    <AppShell
      title="Review"
      subtitle="Be honest with yourself. It is how you improve."
    >
      {!ready ? (
        <div
          aria-busy="true"
          className="grid w-full grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]"
        >
          <div className="h-[320px] w-full animate-pulse rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-6" />
          <div className="h-[200px] w-full animate-pulse rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-6" />
        </div>
      ) : queueItems.length === 0 ? (
        <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-8 text-center shadow-[0_2px_12px_rgba(30,27,75,0.05)] sm:p-12">
          {mistakes.length === 0 ? (
            <>
              <BookOpen
                className="h-11 w-11 text-[#4338CA]"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-semibold text-[#1E1B4B]">
                No mistakes yet. Add your first one.
              </h2>
              <Link
                href="/add"
                className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-[#4338CA] px-6 text-sm font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors hover:bg-[#3730A3]"
              >
                Add mistake
              </Link>
            </>
          ) : (
            <>
              <CheckCircle2
                className="h-11 w-11 text-[#16A34A]"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-semibold text-[#1E1B4B]">
                All caught up! Nothing to review today.
              </h2>
              <Link
                href="/"
                className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-[#4338CA] px-6 text-sm font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors hover:bg-[#3730A3]"
              >
                Back to Home
              </Link>
            </>
          )}
        </section>
      ) : currentIndex >= queueItems.length || !currentMistake ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="w-full rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-6 text-center shadow-[0_2px_12px_rgba(30,27,75,0.05)] sm:p-10"
        >
          <motion.div
            initial={{ scale: 0.6, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0FDF4] text-[#16A34A]"
          >
            <PartyPopper className="h-8 w-8" aria-hidden="true" />
          </motion.div>

          <h2 className="mt-4 text-2xl font-bold text-[#1E1B4B]">
            All done for today!
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] p-4">
              <p className="text-2xl font-bold text-[#1E1B4B]">
                {gotItCount + stillConfusedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B7280]">
                Reviewed
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] p-4">
              <p className="text-2xl font-bold text-[#16A34A]">{gotItCount}</p>
              <p className="mt-1 text-xs font-medium text-[#6B7280]">Got it</p>
            </div>

            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] p-4">
              <p className="text-2xl font-bold text-[#F59E0B]">
                {stillConfusedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B7280]">
                Still confused
              </p>
            </div>

            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] p-4">
              <p className="text-2xl font-bold text-[#4338CA]">
                {completedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-[#6B7280]">
                Completed
              </p>
            </div>
          </div>

          {stillConfusedCount > 0 && (
            <p className="mt-5 text-sm font-medium text-[#6B7280]">
              {stillConfusedCount}{" "}
              {stillConfusedCount === 1 ? "mistake" : "mistakes"} will come back
              tomorrow.
            </p>
          )}

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[#4338CA] px-6 text-sm font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors hover:bg-[#3730A3] sm:w-auto"
            >
              Back to Home
            </Link>
            <Link
              href="/add"
              className="inline-flex min-h-[48px] items-center justify-center px-4 text-sm font-medium text-[#4338CA] hover:text-[#3730A3]"
            >
              Add a mistake
            </Link>
          </div>
        </motion.section>
      ) : (
        (() => {
          const subjectInfo = subjects.find(
            (s) => s.id === currentMistake.subjectId,
          );
          const overdueDays = Math.abs(currentItem.diffDays);
          const dueLabel =
            currentItem.diffDays < 0
              ? `Overdue by ${overdueDays} ${overdueDays === 1 ? "day" : "days"}`
              : "Due today";

          const hasCorrectAnswer = Boolean(currentMistake.correctAnswer);
          const buttonsDisabled =
            savingResult !== null ||
            isTransitioning ||
            (hasCorrectAnswer && !revealed);
          const gotItPreview = previewGotItOutcome(currentMistake);
          const gotItSubtext = gotItPreview.completes
            ? "Completes this mistake"
            : gotItPreview.gapDays === 1
              ? "Comes back in 1 day"
              : `Comes back in ${gotItPreview.gapDays} days`;

          const progressPct = ((currentIndex + 1) / queueItems.length) * 100;

          return (
            <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr] lg:items-start">
              {/* Left column: progress + flashcard */}
              <div className="w-full min-w-0 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-medium text-[#1E1B4B]">
                    <span>
                      {currentIndex + 1} of {queueItems.length}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                    <motion.div
                      className="h-full rounded-full bg-[#4338CA]"
                      initial={false}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.25 }}
                    />
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.section
                    key={currentMistake.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                    className="w-full space-y-5 rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-[0_2px_12px_rgba(30,27,75,0.05)] sm:p-6 lg:p-8"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor: subjectInfo?.color ?? "#4338CA",
                          }}
                        />
                        <span className="truncate text-sm font-semibold text-[#1E1B4B]">
                          {subjectInfo?.name ?? currentMistake.subjectId}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 text-xs font-semibold ${
                          currentItem.diffDays < 0
                            ? "text-[#F59E0B]"
                            : "text-[#4338CA]"
                        }`}
                      >
                        {dueLabel}
                      </span>
                    </div>

                    {currentMistake.reason && (
                      <div>
                        <span className="inline-block rounded-full bg-[#F3F4F6] px-3 py-1 text-xs font-medium text-[#1E1B4B]">
                          {currentMistake.reason}
                        </span>
                      </div>
                    )}

                    <p className="whitespace-pre-line text-xl font-medium leading-relaxed text-[#1E1B4B] lg:text-2xl">
                      {currentMistake.text}
                    </p>

                    {currentMistake.photoPath && (
                      <PhotoThumb
                        path={currentMistake.photoPath}
                        mode="contain"
                        imgClassName="max-h-[320px]"
                        rounded="rounded-[12px]"
                        onOpen={(url) => setLightboxUrl(url)}
                      />
                    )}

                    {hasCorrectAnswer && (
                      <div>
                        {!revealed ? (
                          <motion.button
                            type="button"
                            disabled={savingResult !== null || isTransitioning}
                            whileTap={{ scale: 0.98 }}
                            transition={{ duration: 0.1 }}
                            onClick={() => setRevealed(true)}
                            className="h-[56px] w-full cursor-pointer rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] text-sm font-semibold text-[#4338CA] transition-colors hover:border-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Show answer
                          </motion.button>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="rounded-[12px] border border-[#16A34A]/25 bg-[#F0FDF4] p-4"
                          >
                            <p className="text-xs font-semibold text-[#16A34A]">
                              Correct answer
                            </p>
                            <p className="mt-1 whitespace-pre-line text-base leading-relaxed text-[#1E1B4B]">
                              {currentMistake.correctAnswer}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    )}

                    {/* Answer buttons: fixed above 64px bottom bar on phone, inline in card on tablet/laptop */}
                    <div className="fixed inset-x-0 bottom-[64px] z-20 bg-[#F8F7FF]/95 px-4 pt-2 pb-3 backdrop-blur-xs sm:static sm:inset-auto sm:z-auto sm:bg-transparent sm:p-0 sm:pt-2 sm:backdrop-blur-none">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <motion.button
                            type="button"
                            disabled={buttonsDisabled}
                            whileTap={
                              buttonsDisabled ? undefined : { scale: 0.98 }
                            }
                            transition={{ duration: 0.1 }}
                            onClick={() => void handleAnswer("still_confused")}
                            className={`flex h-[56px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#F59E0B] bg-[#FFFFFF] px-3 text-sm font-semibold text-[#B45309] transition-colors ${
                              buttonsDisabled
                                ? "cursor-not-allowed opacity-45"
                                : "cursor-pointer hover:bg-[#FFFBEB]"
                            }`}
                          >
                            {savingResult === "still_confused" && (
                              <Loader2
                                className="h-4 w-4 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            <span>Still confused</span>
                          </motion.button>
                          <p className="mt-1.5 text-center text-xs text-[#6B7280]">
                            Comes back tomorrow
                          </p>
                        </div>

                        <div>
                          <motion.button
                            type="button"
                            disabled={buttonsDisabled}
                            whileTap={
                              buttonsDisabled ? undefined : { scale: 0.98 }
                            }
                            transition={{ duration: 0.1 }}
                            onClick={() => void handleAnswer("got_it")}
                            className={`flex h-[56px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#16A34A] px-3 text-sm font-semibold text-[#FFFFFF] transition-colors ${
                              buttonsDisabled
                                ? "cursor-not-allowed opacity-45"
                                : "cursor-pointer hover:bg-[#15803D]"
                            }`}
                          >
                            {savingResult === "got_it" && (
                              <Loader2
                                className="h-4 w-4 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            <span>Got it</span>
                          </motion.button>
                          <p className="mt-1.5 text-center text-xs text-[#6B7280]">
                            {gotItSubtext}
                          </p>
                        </div>
                      </div>

                      {saveError && (
                        <p
                          role="alert"
                          className="mt-2 text-center text-xs font-medium text-[#DC2626]"
                        >
                          {saveError}
                        </p>
                      )}
                    </div>
                  </motion.section>
                </AnimatePresence>
              </div>

              {/* Right column: sticky "This session" card */}
              <aside className="w-full min-w-0 rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-[0_2px_12px_rgba(30,27,75,0.05)] lg:sticky lg:top-6 lg:p-6">
                <h2 className="text-base font-semibold text-[#1E1B4B]">
                  This session
                </h2>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-[12px] bg-[#F8F7FF] p-3 text-center">
                    <p className="text-lg font-bold text-[#1E1B4B]">
                      {queueItems.length - currentIndex}
                    </p>
                    <p className="text-xs text-[#6B7280]">Left</p>
                  </div>

                  <div className="rounded-[12px] bg-[#F8F7FF] p-3 text-center">
                    <p className="text-lg font-bold text-[#16A34A]">
                      {gotItCount}
                    </p>
                    <p className="text-xs text-[#6B7280]">Got it</p>
                  </div>

                  <div className="rounded-[12px] bg-[#F8F7FF] p-3 text-center">
                    <p className="text-lg font-bold text-[#F59E0B]">
                      {stillConfusedCount}
                    </p>
                    <p className="text-xs text-[#6B7280]">Still confused</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-[#E5E7EB] pt-4 text-xs text-[#6B7280]">
                  <p>
                    Review {currentMistake.planGap} for{" "}
                    {currentMistake.planDuration}
                  </p>
                  <p>
                    Reviewed {currentMistake.reviewCount}{" "}
                    {currentMistake.reviewCount === 1 ? "time" : "times"} before
                  </p>
                  <p>Plan ends on {formatDateKey(currentMistake.planEndDate)}</p>
                </div>
              </aside>
            </div>
          );
        })()
      )}

      <PhotoLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />
    </AppShell>
  );
}
