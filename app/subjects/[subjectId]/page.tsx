"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import DeleteMistakeDialog from "@/components/DeleteMistakeDialog";
import EditMistakeDialog from "@/components/EditMistakeDialog";
import PhotoLightbox from "@/components/PhotoLightbox";
import PhotoThumb from "@/components/PhotoThumb";
import SuccessMessage from "@/components/SuccessMessage";
import {
  diffDaysFromToday,
  formatShortDate,
  gapToDays,
  getPlanInfo,
} from "@/lib/dates";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";
import { MISTAKE_REASONS, type Mistake } from "@/lib/types";

type StatusFilter = "all" | "active" | "completed";
type ReasonFilter = "all" | "none" | (typeof MISTAKE_REASONS)[number];

export default function SubjectDetailPage() {
  const params = useParams<{ subjectId: string }>();
  const subjectId =
    typeof params?.subjectId === "string" ? params.subjectId : "";

  const { subjects } = useSubjects();
  const { mistakes, markMistakeDone, reopenMistake } = useMistakes();

  const [ready, setReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [reasonFilter, setReasonFilter] = useState<ReasonFilter>("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const [editingMistake, setEditingMistake] = useState<Mistake | null>(null);
  const [deletingMistake, setDeletingMistake] = useState<Mistake | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [savingActionById, setSavingActionById] = useState<
    Record<string, "done" | "reopen">
  >({});
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setReady(true);
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setSearchQuery("");
    setStatusFilter("all");
    setReasonFilter("all");
    setExpandedIds(new Set());
  }, [subjectId]);

  function triggerToast(message: string) {
    setToastMessage(message);
    setShowToast(true);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setShowToast(false);
    }, 2000);
  }

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setReasonFilter("all");
  }

  async function handleMarkDone(mistake: Mistake) {
    if (savingActionById[mistake.id]) return;

    setCardErrors((prev) => {
      if (!prev[mistake.id]) return prev;
      const next = { ...prev };
      delete next[mistake.id];
      return next;
    });
    setSavingActionById((prev) => ({ ...prev, [mistake.id]: "done" }));

    const result = await markMistakeDone(mistake.id);

    setSavingActionById((prev) => {
      const next = { ...prev };
      delete next[mistake.id];
      return next;
    });

    if (!result.ok) {
      setCardErrors((prev) => ({ ...prev, [mistake.id]: result.message }));
      return;
    }

    triggerToast("Moved to Completed");
  }

  async function handleReopen(mistake: Mistake) {
    if (savingActionById[mistake.id]) return;

    setCardErrors((prev) => {
      if (!prev[mistake.id]) return prev;
      const next = { ...prev };
      delete next[mistake.id];
      return next;
    });
    setSavingActionById((prev) => ({ ...prev, [mistake.id]: "reopen" }));

    const result = await reopenMistake(mistake.id);

    setSavingActionById((prev) => {
      const next = { ...prev };
      delete next[mistake.id];
      return next;
    });

    if (!result.ok) {
      setCardErrors((prev) => ({ ...prev, [mistake.id]: result.message }));
      return;
    }

    const gapDays = gapToDays(mistake.planGap);
    triggerToast(
      `Reopened. Next review in ${gapDays} ${gapDays === 1 ? "day" : "days"}`,
    );
  }

  const subject = subjects.find((s) => s.id === subjectId);

  if (!subject) {
    return (
      <AppShell title="Subjects">
        <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-line bg-surface p-8 text-center shadow-card sm:p-12">
          <p className="text-base font-medium text-ink">
            This subject was not found.
          </p>
          <Link
            href="/subjects"
            className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Back to subjects
          </Link>
        </section>
      </AppShell>
    );
  }

  // PAGINATION LATER
  const subjectMistakes = mistakes
    .filter((m) => m.subjectId === subject.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  const query = searchQuery.trim().toLowerCase();

  const filteredMistakes = subjectMistakes.filter((mistake) => {
    if (statusFilter !== "all" && mistake.status !== statusFilter) {
      return false;
    }

    if (reasonFilter === "none" && mistake.reason) {
      return false;
    }
    if (
      reasonFilter !== "all" &&
      reasonFilter !== "none" &&
      mistake.reason !== reasonFilter
    ) {
      return false;
    }

    if (query) {
      const inText = mistake.text.toLowerCase().includes(query);
      const inAnswer = (mistake.correctAnswer ?? "")
        .toLowerCase()
        .includes(query);
      if (!inText && !inAnswer) {
        return false;
      }
    }

    return true;
  });

  const customHeader = (
    <div className="min-w-0">
      <Link
        href="/subjects"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-brand-text hover:text-brand-hover"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Subjects</span>
      </Link>

      <div className="mt-1 flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 rounded-full"
          style={{ backgroundColor: subject.color }}
        />
        <h1 className="truncate text-2xl font-bold tracking-tight text-ink">
          {subject.name}
        </h1>
      </div>

      <p className="mt-1 text-sm text-muted">
        {subjectMistakes.length}{" "}
        {subjectMistakes.length === 1 ? "mistake" : "mistakes"}
      </p>
    </div>
  );

  return (
    <AppShell title={subject.name} customHeader={customHeader}>
      {subjectMistakes.length === 0 ? (
        <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-line bg-surface p-8 text-center shadow-card sm:p-12">
          <p className="text-base font-medium text-ink">
            No mistakes in this subject yet.
          </p>
          <Link
            href="/add"
            className="mt-4 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Add a mistake
          </Link>
        </section>
      ) : (
        <div className="w-full space-y-4">
          {/* Toolbar */}
          <div className="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search box */}
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mistakes"
                aria-label="Search mistakes"
                className="h-[48px] w-full rounded-[12px] border border-line bg-surface pr-11 pl-10 text-sm text-ink placeholder:text-muted focus:border-brand-text focus:ring-2 focus:ring-ring focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-0 right-0 flex h-[48px] w-[44px] cursor-pointer items-center justify-center text-muted hover:text-ink"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Status segmented control */}
              <div
                role="tablist"
                aria-label="Status filter"
                className="grid h-[48px] grid-cols-3 rounded-[12px] border border-line bg-surface p-1"
              >
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "active", label: "Active" },
                    { key: "completed", label: "Completed" },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`cursor-pointer rounded-[8px] px-3 text-xs transition-colors sm:text-sm ${
                        active
                          ? "bg-brand-tint font-semibold text-brand-text"
                          : "font-medium text-muted hover:text-ink"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Reason native select */}
              <select
                value={reasonFilter}
                onChange={(e) =>
                  setReasonFilter(e.target.value as ReasonFilter)
                }
                aria-label="Filter by reason"
                className="h-[48px] rounded-[12px] border border-line bg-surface px-3.5 text-sm text-ink focus:border-brand-text focus:ring-2 focus:ring-ring focus:outline-none"
              >
                <option value="all">All reasons</option>
                {MISTAKE_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
                <option value="none">No reason</option>
              </select>
            </div>
          </div>

          <p className="text-xs font-medium text-muted">
            Showing {filteredMistakes.length} of {subjectMistakes.length}{" "}
            {subjectMistakes.length === 1 ? "mistake" : "mistakes"}
          </p>

          {filteredMistakes.length === 0 ? (
            <section className="flex w-full flex-col items-center justify-center rounded-[16px] border border-line bg-surface p-8 text-center shadow-card sm:p-12">
              <p className="text-base font-medium text-ink">
                No mistakes match your search.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[12px] bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
              >
                Clear filters
              </button>
            </section>
          ) : (
            <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-2 lg:gap-6">
              {filteredMistakes.map((mistake) => {
                const isExpanded = expandedIds.has(mistake.id);

                let statusLabel = "";
                let statusClass = "bg-surface-2 text-muted";

                if (mistake.status === "completed") {
                  statusLabel = "Completed";
                  statusClass = "bg-success-tint text-success-text";
                } else if (ready) {
                  const diffDays = diffDaysFromToday(mistake.nextReviewDate);
                  if (diffDays === 0) {
                    statusLabel = "Due today";
                    statusClass = "bg-brand-tint text-brand-text";
                  } else if (diffDays < 0) {
                    const overdue = Math.abs(diffDays);
                    statusLabel = `Overdue by ${overdue} ${overdue === 1 ? "day" : "days"}`;
                    statusClass = "bg-warn-tint text-warn-ink";
                  } else {
                    statusLabel = `Due in ${diffDays} ${diffDays === 1 ? "day" : "days"}`;
                    statusClass = "bg-surface-2 text-muted";
                  }
                }

                const addedShortDate = ready
                  ? formatShortDate(mistake.createdAt)
                  : "";
                const planInfo =
                  ready && mistake.status === "active"
                    ? getPlanInfo(mistake)
                    : null;
                const planProgressPct = planInfo
                  ? Math.round((planInfo.dayNumber / planInfo.totalDays) * 100)
                  : 0;
                const savingAction = savingActionById[mistake.id];
                const isSavingCard = Boolean(savingAction);
                const cardError = cardErrors[mistake.id];

                return (
                  <article
                    key={mistake.id}
                    className="w-full min-w-0 space-y-3 rounded-[16px] border border-line bg-surface p-4 shadow-card sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        {mistake.reason && (
                          <span className="inline-block rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-ink">
                            {mistake.reason}
                          </span>
                        )}
                      </div>

                      {statusLabel && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleExpand(mistake.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-2 text-left"
                      >
                        <p
                          className={`min-w-0 flex-1 whitespace-pre-line text-sm leading-relaxed text-ink ${
                            isExpanded ? "" : "line-clamp-3"
                          }`}
                        >
                          {mistake.text}
                        </p>
                        <span className="mt-0.5 shrink-0 text-muted">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </button>

                      {!isExpanded && mistake.photoPath && (
                        <PhotoThumb
                          path={mistake.photoPath}
                          size={56}
                          rounded="rounded-[8px]"
                          onOpen={(url) => setLightboxUrl(url)}
                        />
                      )}
                    </div>

                    {isExpanded && mistake.photoPath && (
                      <PhotoThumb
                        path={mistake.photoPath}
                        mode="contain"
                        imgClassName="max-h-[360px]"
                        rounded="rounded-[12px]"
                        onOpen={(url) => setLightboxUrl(url)}
                      />
                    )}

                    {isExpanded && mistake.correctAnswer && (
                      <div className="rounded-[12px] border border-success-line bg-success-tint p-3">
                        <p className="text-xs font-semibold text-success-text">
                          Correct answer
                        </p>
                        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">
                          {mistake.correctAnswer}
                        </p>
                      </div>
                    )}

                    <p className="text-xs text-muted">
                      Review {mistake.planGap} for {mistake.planDuration} ·
                      Reviewed {mistake.reviewCount}{" "}
                      {mistake.reviewCount === 1 ? "time" : "times"}
                      {addedShortDate ? ` · Added ${addedShortDate}` : ""}
                      {mistake.status === "completed"
                        ? " · Completed"
                        : planInfo
                          ? ` · Plan day ${planInfo.dayNumber} of ${planInfo.totalDays}`
                          : ""}
                    </p>

                    {mistake.status === "active" && planInfo && (
                      <div
                        aria-label={`Plan day ${planInfo.dayNumber} of ${planInfo.totalDays}`}
                        className="h-[4px] w-full overflow-hidden rounded-full bg-surface-2"
                      >
                        <div
                          className="h-full rounded-full bg-brand"
                          style={{ width: `${planProgressPct}%` }}
                        />
                      </div>
                    )}

                    {cardError && (
                      <p
                        role="alert"
                        className="rounded-[12px] bg-danger-tint px-3 py-2 text-xs font-medium text-danger-text"
                      >
                        {cardError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                      <button
                        type="button"
                        disabled={isSavingCard}
                        onClick={() => setEditingMistake(mistake)}
                        aria-label="Edit mistake"
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-line bg-surface px-3.5 text-sm font-medium text-ink transition-colors hover:border-brand-text/40 hover:bg-app disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      {mistake.status === "active" ? (
                        <button
                          type="button"
                          disabled={isSavingCard}
                          onClick={() => void handleMarkDone(mistake)}
                          aria-label="Mark mistake as done"
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-success-text/40 bg-surface px-3.5 text-sm font-medium text-success-text transition-colors hover:bg-success-tint disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {savingAction === "done" ? (
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          )}
                          <span>Mark as done</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isSavingCard}
                          onClick={() => void handleReopen(mistake)}
                          aria-label="Reopen mistake"
                          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-brand-text/40 bg-surface px-3.5 text-sm font-medium text-brand-text transition-colors hover:bg-brand-tint disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {savingAction === "reopen" ? (
                            <Loader2
                              className="h-4 w-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <RotateCcw
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          )}
                          <span>Reopen</span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isSavingCard}
                        onClick={() => setDeletingMistake(mistake)}
                        aria-label="Delete mistake"
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 text-sm font-medium text-danger-text transition-colors hover:bg-danger-tint disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <EditMistakeDialog
        mistake={editingMistake}
        onClose={() => setEditingMistake(null)}
        onSaved={(message) => triggerToast(message)}
      />

      <DeleteMistakeDialog
        mistake={deletingMistake}
        onClose={() => setDeletingMistake(null)}
        onDeleted={() => triggerToast("Mistake deleted")}
      />

      <SuccessMessage visible={showToast} message={toastMessage} />

      <PhotoLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />
    </AppShell>
  );
}
