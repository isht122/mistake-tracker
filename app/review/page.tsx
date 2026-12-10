"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Check,
  CheckCircle2,
  Loader2,
  PartyPopper,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import PhotoLightbox from "@/components/PhotoLightbox";
import PhotoThumb from "@/components/PhotoThumb";
import {
  diffDaysFromToday,
  formatDateKey,
  getPlanInfo,
  previewGotItOutcome,
} from "@/lib/dates";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";
import type { ReviewResult } from "@/lib/types";

interface QueueSnapshotItem {
  id: string;
  diffDays: number;
}

type ReviewActionSaving = ReviewResult | "mark_done" | null;

export default function ReviewPage() {
  const { mistakes, reviewMistake, markMistakeDone } = useMistakes();
  const { subjects } = useSubjects();

  const [ready, setReady] = useState(false);
  const [queueItems, setQueueItems] = useState<QueueSnapshotItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [savingResult, setSavingResult] = useState<ReviewActionSaving>(null);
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

  async function handleMarkDone() {
    if (!currentMistake || savingResult !== null || isTransitioning) return;

    setSavingResult("mark_done");
    setSaveError(null);

    const response = await markMistakeDone(currentMistake.id);
    setSavingResult(null);

    if (!response.ok) {
      setSaveError(response.message);
      return;
    }

    setIsTransitioning(true);
    setCompletedCount((prev) => prev + 1);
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
          <div className="h-[320px] w-full animate-pulse rounded-[16px] border border-line bg-surface p-6" />
          <div className="h-[200px] w-full animate-pulse rounded-[16px] border border-line bg-surface p-6" />
        </div>
      ) : queueItems.length === 0 ? (
        <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-line bg-surface p-8 text-center shadow-card sm:p-12">
          {mistakes.length === 0 ? (
            <>
              <BookOpen
                className="h-11 w-11 text-brand-text"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                No mistakes yet. Add your first one.
              </h2>
              <Link
                href="/add"
                className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-6 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-hover"
              >
                Add mistake
              </Link>
            </>
          ) : (
            <>
              <CheckCircle2
                className="h-11 w-11 text-success-text"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-semibold text-ink">
                All caught up! Nothing to review today.
              </h2>
              <Link
                href="/"
                className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-6 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-hover"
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
          className="w-full rounded-[16px] border border-line bg-surface p-6 text-center shadow-card sm:p-10"
        >
          <motion.div
            initial={{ scale: 0.6, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-tint text-success-text"
          >
            <PartyPopper className="h-8 w-8" aria-hidden="true" />
          </motion.div>

          <h2 className="mt-4 text-2xl font-bold text-ink">
            All done for today!
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-[12px] border border-line bg-app p-4">
              <p className="text-2xl font-bold text-ink">
                {gotItCount + stillConfusedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-muted">Reviewed</p>
            </div>

            <div className="rounded-[12px] border border-line bg-app p-4">
              <p className="text-2xl font-bold text-success-text">
                {gotItCount}
              </p>
              <p className="mt-1 text-xs font-medium text-muted">Got it</p>
            </div>

            <div className="rounded-[12px] border border-line bg-app p-4">
              <p className="text-2xl font-bold text-warn-text">
                {stillConfusedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-muted">
                Still confused
              </p>
            </div>

            <div className="rounded-[12px] border border-line bg-app p-4">
              <p className="text-2xl font-bold text-brand-text">
                {completedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-muted">Completed</p>
            </div>
          </div>

          {stillConfusedCount > 0 && (
            <p className="mt-5 text-sm font-medium text-muted">
              {stillConfusedCount}{" "}
              {stillConfusedCount === 1 ? "mistake" : "mistakes"} will come back
              tomorrow.
            </p>
          )}

          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-brand px-6 text-sm font-semibold text-white shadow-card transition-colors hover:bg-brand-hover sm:w-auto"
            >
              Back to Home
            </Link>
            <Link
              href="/add"
              className="inline-flex min-h-[48px] items-center justify-center px-4 text-sm font-medium text-brand-text hover:text-brand-hover"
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
          const planInfo = getPlanInfo(currentMistake);
          const endsLabel =
            planInfo.daysLeft === 0
              ? "ends today"
              : planInfo.daysLeft === 1
                ? "ends in 1 day"
                : `ends in ${planInfo.daysLeft} days`;
          const planSummaryLine = `Plan day ${planInfo.dayNumber} of ${planInfo.totalDays} · ${endsLabel}`;

          return (
            <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr] lg:items-start">
              {/* Left column: progress + flashcard */}
              <div className="w-full min-w-0 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-medium text-ink">
                    <span>
                      {currentIndex + 1} of {queueItems.length}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-line">
                    <motion.div
                      className="h-full rounded-full bg-brand"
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
                    className="w-full space-y-5 rounded-[16px] border border-line bg-surface p-4 shadow-card sm:p-6 lg:p-8"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              subjectInfo?.color ?? "var(--brand)",
                          }}
                        />
                        <span className="truncate text-sm font-semibold text-ink">
                          {subjectInfo?.name ?? currentMistake.subjectId}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 text-xs font-semibold ${
                          currentItem.diffDays < 0
                            ? "text-warn-text"
                            : "text-brand-text"
                        }`}
                      >
                        {dueLabel}
                      </span>
                    </div>

                    {currentMistake.reason && (
                      <div>
                        <span className="inline-block rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-ink">
                          {currentMistake.reason}
                        </span>
                      </div>
                    )}

                    <p className="whitespace-pre-line text-xl font-medium leading-relaxed text-ink lg:text-2xl">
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
                            className="h-[56px] w-full cursor-pointer rounded-[12px] border border-line bg-surface text-sm font-semibold text-brand-text transition-colors hover:border-brand-text disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Show answer
                          </motion.button>
                        ) : (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="rounded-[12px] border border-success-line bg-success-tint p-4"
                          >
                            <p className="text-xs font-semibold text-success-text">
                              Correct answer
                            </p>
                            <p className="mt-1 whitespace-pre-line text-base leading-relaxed text-ink">
                              {currentMistake.correctAnswer}
                            </p>
                          </motion.div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col items-start gap-1.5 border-t border-line pt-4">
                      <button
                        type="button"
                        disabled={savingResult !== null || isTransitioning}
                        onClick={() => void handleMarkDone()}
                        className="inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-[12px] border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-success-text/50 hover:bg-success-tint hover:text-success-text disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {savingResult === "mark_done" ? (
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>Mark as done</span>
                      </button>
                      <p className="text-xs text-muted">
                        I have mastered this. It moves to Completed.
                      </p>
                    </div>

                    {/* Answer buttons: fixed above 64px bottom bar on phone, inline in card on tablet/laptop */}
                    <div className="fixed inset-x-0 bottom-[64px] z-20 bg-app/95 px-4 pt-2 pb-3 backdrop-blur-xs sm:static sm:inset-auto sm:z-auto sm:bg-transparent sm:p-0 sm:pt-2 sm:backdrop-blur-none">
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
                            className={`flex h-[56px] w-full items-center justify-center gap-2 rounded-[12px] border border-warn-text bg-surface px-3 text-sm font-semibold text-warn-ink transition-colors ${
                              buttonsDisabled
                                ? "cursor-not-allowed opacity-45"
                                : "cursor-pointer hover:bg-warn-tint"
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
                          <p className="mt-1.5 text-center text-xs text-muted">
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
                            className={`flex h-[56px] w-full items-center justify-center gap-2 rounded-[12px] bg-success-solid px-3 text-sm font-semibold text-white transition-colors ${
                              buttonsDisabled
                                ? "cursor-not-allowed opacity-45"
                                : "cursor-pointer hover:bg-success-solid-hover"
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
                          <p className="mt-1.5 text-center text-xs text-muted">
                            {gotItSubtext}
                          </p>
                        </div>
                      </div>

                      {saveError && (
                        <p
                          role="alert"
                          className="mt-2 text-center text-xs font-medium text-danger-text"
                        >
                          {saveError}
                        </p>
                      )}
                    </div>
                  </motion.section>
                </AnimatePresence>

                <p className="px-1 text-xs text-muted lg:hidden">
                  {planSummaryLine}
                </p>
              </div>

              {/* Right column: sticky "This session" card */}
              <aside className="w-full min-w-0 rounded-[16px] border border-line bg-surface p-4 shadow-card lg:sticky lg:top-6 lg:p-6">
                <h2 className="text-base font-semibold text-ink">
                  This session
                </h2>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-[12px] bg-app p-3 text-center">
                    <p className="text-lg font-bold text-ink">
                      {queueItems.length - currentIndex}
                    </p>
                    <p className="text-xs text-muted">Left</p>
                  </div>

                  <div className="rounded-[12px] bg-app p-3 text-center">
                    <p className="text-lg font-bold text-success-text">
                      {gotItCount}
                    </p>
                    <p className="text-xs text-muted">Got it</p>
                  </div>

                  <div className="rounded-[12px] bg-app p-3 text-center">
                    <p className="text-lg font-bold text-warn-text">
                      {stillConfusedCount}
                    </p>
                    <p className="text-xs text-muted">Still confused</p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-xs text-muted">
                  <p>
                    Review {currentMistake.planGap} for{" "}
                    {currentMistake.planDuration}
                  </p>
                  <p>
                    Reviewed {currentMistake.reviewCount}{" "}
                    {currentMistake.reviewCount === 1 ? "time" : "times"} before
                  </p>
                  <p className="hidden lg:block">{planSummaryLine}</p>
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
