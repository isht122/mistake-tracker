"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Loader2, X } from "lucide-react";
import PhotoThumb from "@/components/PhotoThumb";
import { useMistakes } from "@/lib/MistakesContext";
import { compressImage } from "@/lib/photos";
import { useSubjects } from "@/lib/SubjectsContext";
import { MISTAKE_REASONS, type Mistake, type MistakeReason } from "@/lib/types";

interface EditMistakeDialogProps {
  mistake: Mistake | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export default function EditMistakeDialog({
  mistake,
  onClose,
  onSaved,
}: EditMistakeDialogProps) {
  const { subjects } = useSubjects();
  const { updateMistake } = useMistakes();

  const [subjectId, setSubjectId] = useState("");
  const [text, setText] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [reason, setReason] = useState<MistakeReason | null>(null);
  const [newPhotoBlob, setNewPhotoBlob] = useState<Blob | null>(null);
  const [newPhotoPreviewUrl, setNewPhotoPreviewUrl] = useState<string | null>(
    null,
  );
  const [markedRemovePhoto, setMarkedRemovePhoto] = useState(false);
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const newPreviewUrlRef = useRef<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  newPreviewUrlRef.current = newPhotoPreviewUrl;

  const isOpen = mistake !== null;

  function revokeNewPreview() {
    if (newPreviewUrlRef.current) {
      URL.revokeObjectURL(newPreviewUrlRef.current);
    }
    setNewPhotoPreviewUrl(null);
    setNewPhotoBlob(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  useEffect(() => {
    if (mistake) {
      setSubjectId(mistake.subjectId);
      setText(mistake.text);
      setCorrectAnswer(mistake.correctAnswer ?? "");
      setReason(mistake.reason ?? null);
      if (newPreviewUrlRef.current) {
        URL.revokeObjectURL(newPreviewUrlRef.current);
      }
      setNewPhotoPreviewUrl(null);
      setNewPhotoBlob(null);
      setMarkedRemovePhoto(false);
      setCompressingPhoto(false);
      setPhotoError(null);
      setSaving(false);
      setError(null);
    }
  }, [mistake]);

  useEffect(() => {
    return () => {
      if (newPreviewUrlRef.current) {
        URL.revokeObjectURL(newPreviewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      const frame = requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });

      return () => cancelAnimationFrame(frame);
    }

    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;

    if (newPreviewUrlRef.current) {
      URL.revokeObjectURL(newPreviewUrlRef.current);
      setNewPhotoPreviewUrl(null);
      setNewPhotoBlob(null);
    }

    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev && document.contains(prev)) {
      prev.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, saving, onClose]);

  async function handlePhotoSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setCompressingPhoto(true);
    setPhotoError(null);
    if (error) setError(null);

    try {
      const compressed = await compressImage(file);
      if (newPreviewUrlRef.current) {
        URL.revokeObjectURL(newPreviewUrlRef.current);
      }
      const objectUrl = URL.createObjectURL(compressed);
      setNewPhotoBlob(compressed);
      setNewPhotoPreviewUrl(objectUrl);
      setMarkedRemovePhoto(false);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : "This photo type is not supported. Please try a JPEG or PNG photo.",
      );
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } finally {
      setCompressingPhoto(false);
    }
  }

  const trimmedText = text.trim();
  const trimmedCorrect = correctAnswer.trim();
  const origCorrect = (mistake?.correctAnswer ?? "").trim();
  const origReason = mistake?.reason ?? null;
  const photoChanged =
    newPhotoBlob !== null ||
    (Boolean(mistake?.photoPath) && markedRemovePhoto);

  const hasChanges =
    mistake !== null &&
    (subjectId !== mistake.subjectId ||
      trimmedText !== mistake.text.trim() ||
      trimmedCorrect !== origCorrect ||
      reason !== origReason ||
      photoChanged);

  const canSave =
    !saving && !compressingPhoto && hasChanges && trimmedText.length > 0;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!mistake || !canSave) return;

    setSaving(true);
    setError(null);

    const result = await updateMistake(mistake.id, {
      subjectId,
      text: trimmedText,
      correctAnswer: trimmedCorrect || null,
      reason,
      ...(newPhotoBlob ? { newPhotoBlob } : {}),
      ...(markedRemovePhoto && !newPhotoBlob ? { removePhoto: true } : {}),
    });

    setSaving(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    const moved = subjectId !== mistake.subjectId;
    const targetSubjectName =
      subjects.find((s) => s.id === subjectId)?.name ?? "another subject";

    revokeNewPreview();
    onClose();
    onSaved(moved ? `Moved to ${targetSubjectName}` : "Changes saved");
  }

  return (
    <AnimatePresence>
      {mistake && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-mistake-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1E1B4B]/40 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[16px] border border-[#E5E7EB] bg-[#FFFFFF] shadow-[0_8px_32px_rgba(30,27,75,0.16)] sm:max-w-[560px] sm:rounded-[16px]"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3 sm:px-6">
              <h2
                id="edit-mistake-title"
                className="text-lg font-semibold text-[#1E1B4B]"
              >
                Edit mistake
              </h2>

              <button
                ref={closeButtonRef}
                type="button"
                disabled={saving}
                onClick={onClose}
                aria-label="Close edit dialog"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#F8F7FF] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <fieldset
                disabled={saving}
                className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
              >
                <div>
                  <label
                    htmlFor="edit-mistake-subject"
                    className="mb-1.5 block text-sm font-medium text-[#1E1B4B]"
                  >
                    Subject
                  </label>
                  <select
                    id="edit-mistake-subject"
                    value={subjectId}
                    onChange={(e) => {
                      setSubjectId(e.target.value);
                      if (error) setError(null);
                    }}
                    className="h-[48px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 text-base text-[#1E1B4B] focus:border-[#4338CA] focus:outline-none disabled:opacity-60"
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="edit-what-went-wrong"
                    className="mb-1.5 block text-sm font-medium text-[#1E1B4B]"
                  >
                    What went wrong?
                  </label>
                  <textarea
                    id="edit-what-went-wrong"
                    rows={4}
                    maxLength={2000}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      if (error) setError(null);
                    }}
                    className="min-h-[112px] w-full resize-y rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-base text-[#1E1B4B] focus:border-[#4338CA] focus:outline-none disabled:opacity-60"
                  />
                </div>

                {/* Photo section */}
                <div>
                  <p className="mb-1.5 text-sm font-medium text-[#1E1B4B]">
                    Photo
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoSelected(e)}
                    className="hidden"
                    aria-label="Add or replace photo"
                  />

                  {compressingPhoto ? (
                    <div className="flex h-[96px] w-full items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#E5E7EB] bg-[#F8F7FF] text-xs font-medium text-[#4338CA]">
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Preparing photo...</span>
                    </div>
                  ) : newPhotoPreviewUrl ? (
                    <div className="flex items-center gap-3">
                      <div className="h-[96px] w-[96px] shrink-0 overflow-hidden rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={newPhotoPreviewUrl}
                          alt="Photo of the mistake"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 text-sm font-medium text-[#1E1B4B] hover:border-[#4338CA]/40 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            revokeNewPreview();
                            if (mistake.photoPath) {
                              setMarkedRemovePhoto(true);
                            }
                          }}
                          className="min-h-[44px] cursor-pointer rounded-[12px] px-3.5 text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : mistake.photoPath && markedRemovePhoto ? (
                    <div className="flex min-h-[56px] items-center justify-between gap-3 rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] px-3.5 py-2">
                      <p className="text-sm text-[#6B7280]">
                        Photo will be removed
                      </p>
                      <button
                        type="button"
                        onClick={() => setMarkedRemovePhoto(false)}
                        className="min-h-[44px] cursor-pointer px-2 text-sm font-semibold text-[#4338CA] hover:text-[#3730A3] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Undo
                      </button>
                    </div>
                  ) : mistake.photoPath ? (
                    <div className="flex items-center gap-3">
                      <PhotoThumb
                        path={mistake.photoPath}
                        size={96}
                        rounded="rounded-[12px]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="min-h-[44px] cursor-pointer rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 text-sm font-medium text-[#1E1B4B] hover:border-[#4338CA]/40 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => setMarkedRemovePhoto(true)}
                          className="min-h-[44px] cursor-pointer rounded-[12px] px-3.5 text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-[96px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border border-dashed border-[#E5E7EB] bg-[#F8F7FF] px-3 text-xs font-medium text-[#4338CA] transition-colors hover:border-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Camera className="h-5 w-5" aria-hidden="true" />
                      <span>Add photo</span>
                    </button>
                  )}

                  {photoError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-medium text-[#DC2626]"
                    >
                      {photoError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="edit-correct-answer"
                    className="mb-1.5 block text-sm font-medium text-[#1E1B4B]"
                  >
                    Correct answer
                  </label>
                  <textarea
                    id="edit-correct-answer"
                    rows={3}
                    maxLength={2000}
                    value={correctAnswer}
                    onChange={(e) => {
                      setCorrectAnswer(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="What should it be?"
                    className="min-h-[84px] w-full resize-y rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-[#1E1B4B]">
                    Reason
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {MISTAKE_REASONS.map((option) => {
                      const isSelected = reason === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setReason((prev) =>
                              prev === option ? null : option,
                            );
                            if (error) setError(null);
                          }}
                          aria-pressed={isSelected}
                          className={`min-h-[48px] cursor-pointer rounded-[12px] border px-3 py-2 text-center text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                            isSelected
                              ? "border-[#4338CA] bg-[#4338CA] text-[#FFFFFF]"
                              : "border-[#E5E7EB] bg-[#FFFFFF] text-[#1E1B4B] hover:border-[#4338CA]/40"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <p className="text-xs text-[#6B7280]">
                  The review plan and review dates stay the same.
                </p>
              </fieldset>

              <div className="border-t border-[#E5E7EB] p-4 sm:px-6">
                {error && (
                  <p
                    role="alert"
                    className="mb-3 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={!canSave}
                    className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#4338CA] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#3730A3] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
                  >
                    {saving ? (
                      <Loader2
                        className="h-5 w-5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      "Save changes"
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={onClose}
                    className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-5 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
