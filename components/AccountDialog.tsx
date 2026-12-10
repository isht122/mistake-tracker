"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, LogOut, Monitor, Moon, Sun, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useTheme, type ThemePreference } from "@/lib/ThemeContext";

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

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
  const { preference, setPreference } = useTheme();

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const themeButtonsRef = useRef<(HTMLButtonElement | null)[]>([]);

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

  function handleThemeKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowDown" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowUp"
    ) {
      return;
    }

    event.preventDefault();
    const delta =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const nextIndex =
      (index + delta + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    setPreference(THEME_OPTIONS[nextIndex].value);
    themeButtonsRef.current[nextIndex]?.focus();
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[16px] border border-line bg-surface shadow-card sm:max-w-[480px] sm:rounded-[16px]"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-6">
              <h2
                id="account-dialog-title"
                className="text-lg font-semibold text-ink"
              >
                Account
              </h2>

              <button
                ref={closeButtonRef}
                type="button"
                disabled={deleting}
                onClick={onClose}
                aria-label="Close account window"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-muted hover:bg-app hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto p-4 sm:p-6">
              {/* Top user info */}
              <div className="flex items-center gap-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-tint text-base font-semibold text-brand-text">
                  {avatarLetter}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-semibold text-ink">
                    {email}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">Signed in</p>
                </div>
              </div>

              {/* Log out button */}
              <button
                type="button"
                disabled={deleting}
                onClick={() => void signOut()}
                className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line bg-surface text-sm font-semibold text-ink transition-colors hover:border-brand-text/40 hover:bg-app disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Log out</span>
              </button>

              {/* Appearance */}
              <div className="border-t border-line pt-5">
                <h3 className="mb-2 text-sm font-semibold text-ink">
                  Appearance
                </h3>

                <div
                  role="radiogroup"
                  aria-label="Appearance"
                  className="grid grid-cols-3 gap-1 rounded-[12px] border border-line bg-surface-2 p-1"
                >
                  {THEME_OPTIONS.map((option, index) => {
                    const Icon = option.icon;
                    const selected = preference === option.value;

                    return (
                      <button
                        key={option.value}
                        ref={(el) => {
                          themeButtonsRef.current[index] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={option.label}
                        tabIndex={selected ? 0 : -1}
                        disabled={deleting}
                        onClick={() => setPreference(option.value)}
                        onKeyDown={(e) => handleThemeKeyDown(e, index)}
                        className={`flex h-[48px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm ${
                          selected
                            ? "border border-brand-text bg-brand-tint text-brand-text"
                            : "border border-transparent bg-surface-2 text-muted hover:text-ink"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-1.5 text-xs text-muted">
                  System follows your device setting.
                </p>
              </div>

              {/* Divider + Danger zone */}
              <div className="border-t border-line pt-5">
                <div className="rounded-[12px] border border-danger-line bg-danger-tint p-4">
                  <h3 className="text-sm font-semibold text-danger-title">
                    Delete account
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink">
                    This permanently deletes your account, all your subjects,
                    mistakes and photos. This cannot be undone.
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
                      className="mt-3.5 flex h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] border border-danger-text bg-surface text-sm font-semibold text-danger-text transition-colors hover:bg-danger-tint disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete account
                    </button>
                  ) : (
                    <div className="mt-3.5 space-y-3">
                      <div>
                        <label
                          htmlFor="delete-confirm-input"
                          className="mb-1.5 block text-xs font-medium text-danger-title"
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
                          className="h-[48px] w-full rounded-[12px] border border-danger-line bg-surface px-3.5 text-base text-ink placeholder:text-muted focus:border-danger-text focus:outline-none disabled:opacity-60"
                        />
                      </div>

                      {deleteError && (
                        <p
                          role="alert"
                          className="text-xs font-medium text-danger-text"
                        >
                          {deleteError}
                        </p>
                      )}

                      <button
                        type="button"
                        disabled={!canDeleteForever}
                        onClick={() => void handleDeleteForever()}
                        className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-danger-solid text-sm font-semibold text-white transition-colors hover:bg-danger-solid-hover disabled:cursor-not-allowed disabled:opacity-50"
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
                        className="flex min-h-[44px] w-full cursor-pointer items-center justify-center text-sm font-medium text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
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
