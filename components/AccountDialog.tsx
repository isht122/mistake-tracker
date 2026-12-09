"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, LogOut, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

interface AccountDialogProps {
  isOpen: boolean;
  onClose: () => void;
  fallbackFocusRef?: RefObject<HTMLElement | null>;
}

export default function AccountDialog({
  isOpen,
  onClose,
  fallbackFocusRef,
}: AccountDialogProps) {
  const { user, signOut, deleteAccount } = useAuth();

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const email = user?.email ?? "";
  const avatarLetter = (email.trim()[0] ?? "U").toUpperCase();
  const canDeleteForever =
    confirmInput.trim().toUpperCase() === "DELETE" && !deleting;

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      setShowConfirm(false);
      setConfirmInput("");
      setDeleteError(null);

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
    } else if (
      fallbackFocusRef?.current &&
      document.contains(fallbackFocusRef.current)
    ) {
      fallbackFocusRef.current.focus();
    }
  }, [isOpen, fallbackFocusRef]);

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

  async function handleDeleteForever() {
    if (!canDeleteForever) return;

    setDeleting(true);
    setDeleteError(null);

    const result = await deleteAccount();
    if (!result.ok) {
      setDeleting(false);
      setDeleteError(result.message);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-dialog-title"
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
            className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[16px] border border-[#E5E7EB] bg-[#FFFFFF] shadow-[0_8px_32px_rgba(30,27,75,0.16)] sm:max-w-[480px] sm:rounded-[16px]"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3 sm:px-6">
              <h2
                id="account-dialog-title"
                className="text-lg font-semibold text-[#1E1B4B]"
              >
                Account
              </h2>

              <button
                ref={closeButtonRef}
                type="button"
                disabled={deleting}
                onClick={onClose}
                aria-label="Close account window"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#F8F7FF] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto p-4 sm:p-6">
              {/* Top user info */}
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-base font-semibold text-[#4338CA]">
                  {avatarLetter}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-semibold text-[#1E1B4B]">
                    {email}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B7280]">Signed in</p>
                </div>
              </div>

              {/* Log out button */}
              <button
                type="button"
                disabled={deleting}
                onClick={() => void signOut()}
                className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] text-sm font-semibold text-[#1E1B4B] transition-colors hover:border-[#4338CA]/40 hover:bg-[#F8F7FF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Log out</span>
              </button>

              {/* Divider + Danger zone */}
              <div className="border-t border-[#E5E7EB] pt-5">
                <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] p-4">
                  <h3 className="text-sm font-semibold text-[#991B1B]">
                    Delete account
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#1E1B4B]">
                    This permanently deletes your account, all your subjects and
                    all your mistakes. This cannot be undone.
                  </p>

                  {!showConfirm ? (
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => {
                        setShowConfirm(true);
                        setConfirmInput("");
                        setDeleteError(null);
                      }}
                      className="mt-3.5 flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] border border-[#DC2626] bg-[#FFFFFF] text-sm font-semibold text-[#DC2626] transition-colors hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete account
                    </button>
                  ) : (
                    <div className="mt-3.5 space-y-3">
                      <div>
                        <label
                          htmlFor="delete-confirm-input"
                          className="mb-1.5 block text-xs font-medium text-[#991B1B]"
                        >
                          Type DELETE to confirm
                        </label>
                        <input
                          id="delete-confirm-input"
                          type="text"
                          value={confirmInput}
                          disabled={deleting}
                          onChange={(e) => setConfirmInput(e.target.value)}
                          autoComplete="off"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder="DELETE"
                          className="h-[48px] w-full rounded-[12px] border border-[#FECACA] bg-[#FFFFFF] px-3.5 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#DC2626] focus:outline-none disabled:opacity-60"
                        />
                      </div>

                      {deleteError && (
                        <p
                          role="alert"
                          className="text-xs font-medium text-[#DC2626]"
                        >
                          {deleteError}
                        </p>
                      )}

                      <button
                        type="button"
                        disabled={!canDeleteForever}
                        onClick={() => void handleDeleteForever()}
                        className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#DC2626] text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deleting ? (
                          <Loader2
                            className="h-5 w-5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          "Delete my account forever"
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => {
                          setShowConfirm(false);
                          setConfirmInput("");
                          setDeleteError(null);
                        }}
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-center text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
