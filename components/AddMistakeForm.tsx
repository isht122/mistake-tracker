"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, ChevronDown, ChevronUp, X } from "lucide-react";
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
  onSaveMistake: (mistake: NewMistakeInput) => void;
}

export default function AddMistakeForm({
  onSaveMistake,
}: AddMistakeFormProps) {
  const { subjects } = useSubjects();
  const [subject, setSubject] = useState<string | null>(null);
  const [whatWentWrong, setWhatWentWrong] = useState("");
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [reason, setReason] = useState<MistakeReason | null>(null);
  const [reviewPlan, setReviewPlan] = useState<ReviewPlan>(DEFAULT_REVIEW_PLAN);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeSubjectId =
    subject && subjects.some((s) => s.id === subject) ? subject : null;

  const canSave =
    activeSubjectId !== null &&
    (whatWentWrong.trim().length > 0 || photoPreviewUrl !== null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreviewUrl(previewUrl);
  }

  function handleRemovePhoto() {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!canSave || activeSubjectId === null) return;

    const newMistake: NewMistakeInput = {
      subjectId: activeSubjectId,
      text: whatWentWrong.trim(),
      ...(photoPreviewUrl ? { photoPreview: photoPreviewUrl } : {}),
      ...(correctAnswer.trim() ? { correctAnswer: correctAnswer.trim() } : {}),
      ...(reason ? { reason } : {}),
      planDuration: reviewPlan.duration,
      planGap: reviewPlan.gap,
    };

    onSaveMistake(newMistake);

    setWhatWentWrong("");
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
      <form onSubmit={handleSave} className="w-full min-w-0 space-y-4">
        <section className="w-full space-y-5 rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 shadow-[0_2px_12px_rgba(30,27,75,0.05)] lg:p-6">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-[#1E1B4B]">Subject</p>
              <button
                type="button"
                onClick={() => setIsManageOpen(true)}
                className="inline-flex min-h-[48px] cursor-pointer items-center px-2 text-sm font-medium text-[#4338CA] hover:text-[#3730A3]"
              >
                Manage
              </button>
            </div>
            <SubjectChips
              selectedSubject={activeSubjectId}
              onSelect={setSubject}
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
                value={whatWentWrong}
                onChange={(e) => setWhatWentWrong(e.target.value)}
                placeholder="Write down the mistake..."
                className="min-h-[120px] w-full flex-1 resize-y rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none sm:min-h-[176px]"
              />

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
                aria-label="Add photo"
              />

              {photoPreviewUrl ? (
                <div className="relative h-[96px] w-full shrink-0 overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] sm:h-auto sm:min-h-[176px] sm:w-[160px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreviewUrl}
                    alt="Selected mistake preview"
                    className="h-full w-full object-cover"
                  />
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    transition={{ duration: 0.1 }}
                    onClick={handleRemovePhoto}
                    aria-label="Remove photo"
                    className="absolute top-0 right-0 flex h-12 w-12 cursor-pointer items-start justify-end p-1.5"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1E1B4B]/80 text-[#FFFFFF]">
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.1 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-[96px] w-full shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-[#E5E7EB] bg-[#F8F7FF] px-3 text-xs font-medium text-[#4338CA] hover:border-[#4338CA] sm:h-auto sm:min-h-[176px] sm:w-[160px]"
                >
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span className="text-center leading-tight">Add photo</span>
                </motion.button>
              )}
            </div>
          </div>

          <div className="border-t border-[#E5E7EB] pt-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.1 }}
              onClick={() => setShowMoreDetails((prev) => !prev)}
              aria-expanded={showMoreDetails}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-between text-sm font-medium text-[#4338CA] hover:text-[#3730A3]"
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
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    placeholder="What should it be?"
                    className="min-h-[64px] w-full resize-y rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none"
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
                          whileTap={{ scale: 0.97 }}
                          transition={{ duration: 0.1 }}
                          onClick={() =>
                            setReason((prev) => (prev === option ? null : option))
                          }
                          aria-pressed={isSelected}
                          className={`min-h-[48px] cursor-pointer rounded-[12px] border px-3 py-2 text-center text-sm font-medium transition-colors ${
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
          <motion.button
            type="submit"
            disabled={!canSave}
            whileTap={canSave ? { scale: 0.98 } : undefined}
            transition={{ duration: 0.1 }}
            className={`h-[56px] w-full rounded-[12px] text-base font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors ${
              canSave
                ? "cursor-pointer bg-[#4338CA] hover:bg-[#3730A3]"
                : "cursor-not-allowed bg-[#4338CA]/40 shadow-none"
            }`}
          >
            Save mistake
          </motion.button>
        </div>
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
