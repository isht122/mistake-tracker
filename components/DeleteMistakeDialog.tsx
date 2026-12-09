"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, X } from "lucide-react";
import { useMistakes } from "@/lib/MistakesContext";
import type { Mistake } from "@/lib/types";

interface DeleteMistakeDialogProps {
  mistake: Mistake | null;
  onClose: () => void;
  onDeleted: () => void;
}

export default function DeleteMistakeDialog({
  mistake,
  onClose,
  onDeleted,
}: DeleteMistakeDialogProps) {
  const { deleteMistake } = useMistakes();

  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const isOpen = mistake !== null;

  useEffect(() => {
    if (mistake) {
      setDeleting(false);
      setError(null);
    }
  }, [mistake]);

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

    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    if (prev && document.contains(prev)) {
      prev.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !deleting) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, deleting, onClose]);

  async function handleConfirmDelete() {
    if (!mistake || deleting) return;

    setDeleting(true);
    setError(null);

    const result = await deleteMistake(mistake.id);
    setDeleting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    onClose();
    onDeleted();
  }

  return (
    <AnimatePresence>
      {mistake && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-mistake-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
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
            className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[16px] border border-[#E5E7EB] bg-[#FFFFFF] shadow-[0_8px_32px_rgba(30,27,75,0.16)] sm:max-w-[420px] sm:rounded-[16px]"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3 sm:px-6">
              <h2
                id="delete-mistake-title"
                className="text-lg font-semibold text-[#1E1B4B]"
              >
                Delete this mistake?
              </h2>

              <button
                ref={closeButtonRef}
                type="button"
                disabled={deleting}
                onClick={onClose}
                aria-label="Close delete dialog"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#F8F7FF] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-4 sm:p-6">
              <p className="line-clamp-2 rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] p-3 text-sm text-[#1E1B4B]">
                {mistake.text}
              </p>

              <p className="text-sm text-[#6B7280]">This cannot be undone.</p>

              {error && (
                <p role="alert" className="text-xs font-medium text-[#DC2626]">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-2 pt-1 sm:flex-row-reverse">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleConfirmDelete()}
                  className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#DC2626] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
                >
                  {deleting ? (
                    <Loader2
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    "Delete"
                  )}
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={onClose}
                  className="flex h-[52px] w-full cursor-pointer items-center justify-center rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-5 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
