"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import ManageSubjectsPanel from "@/components/ManageSubjectsPanel";
import ReviewPlanPicker from "@/components/ReviewPlanPicker";
import SubjectChips from "@/components/SubjectChips";
import SuccessMessage from "@/components/SuccessMessage";
import { useSubjects } from "@/lib/SubjectsContext";
import type { MistakeReason, NewMistakeInput, ReviewPlan } from "@/lib/types";

const REASONS: MistakeReason[] = [
  "Silly mistake",
  "Concept not clear",
  "Calculation error",
  "Misread question",
];

const DEFAULT_REVIEW_PLAN: ReviewPlan = {
  gap: "every 3 days",
  duration: "1 month",
};

interface AddMistakeFormProps {
  onSaveMistake: (
    mistake: NewMistakeInput,
  ) => Promise<{ ok: true } | { ok: false; message: string }>;
}

export default function AddMistakeForm({
  onSaveMistake,
}: AddMistakeFormProps) {
  const { subjects } = useSubjects();
  const [subject, setSubject] = useState<string | null>(null);
  const [whatWentWrong, setWhatWentWrong] = useState("");
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [reason, setReason] = useState<MistakeReason | null>(null);
  const [reviewPlan, setReviewPlan] = useState<ReviewPlan>(DEFAULT_REVIEW_PLAN);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);

  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeSubjectId =
    subject && subjects.some((s) => s.id === subject) ? subject : null;

  const canSave =
    !saving && activeSubjectId !== null && whatWentWrong.trim().length > 0;

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!canSave || activeSubjectId === null) return;

    setSaving(true);
    setSaveError(null);

    const newMistake: NewMistakeInput = {
      subjectId: activeSubjectId,
      text: whatWentWrong.trim(),
      ...(correctAnswer.trim() ? { correctAnswer: correctAnswer.trim() } : {}),
      ...(reason ? { reason } : {}),
      planDuration: reviewPlan.duration,
      planGap: reviewPlan.gap,
    };

    const result = await onSaveMistake(newMistake);
    setSaving(false);

    if (!result.ok) {
      setSaveError(result.message);
      return;
    }

    setWhatWentWrong("");
    setCorrectAnswer("");
    setReason(null);
    setShowMoreDetails(false);

    setShowSuccess(true);
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  }

  return (
    <>
      <form onSubmit={(e) => void handleSave(e)} className="w-full min-w-0">
        <fieldset disabled={saving} className="min-w-0 space-y-4">
          <section className="w-full space-y-5 rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-[0_2px_12px_rgba(30,27,75,0.05)] lg:p-6">
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#1E1B4B]">Subject</p>
                <button
                  type="button"
                  onClick={() => setIsManageOpen(true)}
                  className="inline-flex min-h-[48px] cursor-pointer items-center px-2 text-sm font-medium text-[#4338CA] hover:text-[#3730A3] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Manage
                </button>
              </div>
              <SubjectChips
                selectedSubject={activeSubjectId}
                onSelect={(id) => {
                  setSubject(id);
                  if (saveError) setSaveError(null);
                }}
              />
            </div>

            <div>
              <label
                htmlFor="what-went-wrong"
                className="mb-2 block text-sm font-medium text-[#1E1B4B]"
              >
                What went wrong?
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <textarea
                  id="what-went-wrong"
                  rows={4}
                  maxLength={2000}
                  value={whatWentWrong}
                  onChange={(e) => {
                    setWhatWentWrong(e.target.value);
                    if (saveError) setSaveError(null);
                  }}
                  placeholder="Write down the mistake..."
                  className="min-h-[120px] w-full flex-1 resize-y rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none disabled:opacity-60 sm:min-h-[176px]"
                />

                {/* PHOTOS LATER (Step D): upload to Supabase Storage and save photo_path. */}
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="flex h-[96px] w-full shrink-0 cursor-not-allowed flex-col items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-[#E5E7EB] bg-[#F3F4F6] px-3 text-xs font-medium text-[#6B7280]/70 sm:h-auto sm:min-h-[176px] sm:w-[160px]"
                >
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span className="text-center leading-tight">Add photo</span>
                  <span className="rounded-full bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#6B7280]">
                    Soon
                  </span>
                </button>
              </div>
            </div>

            <div className="border-t border-[#E5E7EB] pt-2">
              <motion.button
                type="button"
                whileTap={saving ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.1 }}
                onClick={() => setShowMoreDetails((prev) => !prev)}
                aria-expanded={showMoreDetails}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-sm font-medium text-[#4338CA] hover:text-[#3730A3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Add more details</span>
                {showMoreDetails ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </motion.button>

              {showMoreDetails && (
                <div className="space-y-4 pt-2">
                  <div>
                    <label
                      htmlFor="correct-answer"
                      className="mb-2 block text-sm font-medium text-[#1E1B4B]"
                    >
                      Correct answer
                    </label>
                    <textarea
                      id="correct-answer"
                      rows={2}
                      maxLength={2000}
                      value={correctAnswer}
                      onChange={(e) => {
                        setCorrectAnswer(e.target.value);
                        if (saveError) setSaveError(null);
                      }}
                      placeholder="What should it be?"
                      className="min-h-[64px] w-full resize-y rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-medium text-[#1E1B4B]">
                      Reason
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {REASONS.map((option) => {
                        const isSelected = reason === option;
                        return (
                          <motion.button
                            key={option}
                            type="button"
                            whileTap={saving ? undefined : { scale: 0.97 }}
                            transition={{ duration: 0.1 }}
                            onClick={() => {
                              setReason((prev) =>
                                prev === option ? null : option,
                              );
                              if (saveError) setSaveError(null);
                            }}
                            aria-pressed={isSelected}
                            className={`min-h-[48px] cursor-pointer rounded-[12px] border px-3 py-2 text-center text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                              isSelected
                                ? "border-[#4338CA] bg-[#4338CA] text-[#FFFFFF]"
                                : "border-[#E5E7EB] bg-[#FFFFFF] text-[#1E1B4B] hover:border-[#4338CA]/40"
                            }`}
                          >
                            {option}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          <ReviewPlanPicker plan={reviewPlan} onChange={setReviewPlan} />

          <div className="fixed inset-x-0 bottom-[64px] z-20 bg-[#F8F7FF]/95 px-4 pt-2 pb-3 backdrop-blur-xs sm:static sm:inset-auto sm:z-auto sm:bg-transparent sm:p-0 sm:pt-1 sm:backdrop-blur-none">
            {saveError && (
              <p
                role="alert"
                className="mb-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
              >
                {saveError}
              </p>
            )}

            <motion.button
              type="submit"
              disabled={!canSave}
              whileTap={canSave ? { scale: 0.98 } : undefined}
              transition={{ duration: 0.1 }}
              className={`flex h-[56px] w-full items-center justify-center rounded-[12px] text-base font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors ${
                canSave
                  ? "cursor-pointer bg-[#4338CA] hover:bg-[#3730A3]"
                  : "cursor-not-allowed bg-[#4338CA]/40 shadow-none"
              }`}
            >
              {saving ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                "Save mistake"
              )}
            </motion.button>
          </div>
        </fieldset>
      </form>

      <ManageSubjectsPanel
        isOpen={isManageOpen}
        onClose={() => setIsManageOpen(false)}
        selectedSubjectId={activeSubjectId}
        onClearSelectedSubject={() => setSubject(null)}
      />

      <SuccessMessage visible={showSuccess} />
    </>
  );
}
