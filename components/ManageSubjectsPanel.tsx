"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Palette, Pencil, Plus, Trash2, X } from "lucide-react";
import InlineAddSubjectBox from "@/components/InlineAddSubjectBox";
import StarterSetCards from "@/components/StarterSetCards";
import SuccessMessage from "@/components/SuccessMessage";
import {
  STARTER_SETS,
  SUBJECT_COLORS,
  type StarterSetKey,
} from "@/data/starterSets";
import { useMistakes } from "@/lib/MistakesContext";
import { removePhotos } from "@/lib/photos";
import { useSubjects } from "@/lib/SubjectsContext";

type PanelView =
  | "list"
  | "starter-pick"
  | "starter-mode"
  | "starter-replace-confirm";

interface ManageSubjectsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSubjectId?: string | null;
  onClearSelectedSubject?: () => void;
}

export default function ManageSubjectsPanel({
  isOpen,
  onClose,
  selectedSubjectId = null,
  onClearSelectedSubject,
}: ManageSubjectsPanelProps) {
  const {
    subjects,
    applyStarterSet,
    renameSubject,
    changeSubjectColor,
    deleteSubject,
  } = useSubjects();
  const {
    mistakes,
    removeMistakesOfSubject,
    clearAllMistakes,
  } = useMistakes();

  const [view, setView] = useState<PanelView>("list");
  const [selectedSetKey, setSelectedSetKey] = useState<StarterSetKey | null>(
    null,
  );
  const [panelError, setPanelError] = useState<string | null>(null);
  const [addLimitNote, setAddLimitNote] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("Subjects updated");
  const [showToast, setShowToast] = useState(false);

  const [busy, setBusy] = useState(false);

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);

  const [colorPickerId, setColorPickerId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, busy, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setView("list");
      setSelectedSetKey(null);
      setPanelError(null);
      setAddLimitNote(null);
      setBusy(false);
      setRenamingId(null);
      setRenameValue("");
      setRenameError(null);
      setColorPickerId(null);
      setConfirmDeleteId(null);
      setIsAdding(false);
    }
  }, [isOpen]);

  function triggerUpdatedToast(message = "Subjects updated") {
    setToastMessage(message);
    setShowToast(true);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setShowToast(false);
    }, 2000);
  }

  function startRename(id: string, currentName: string) {
    if (busy) return;
    setPanelError(null);
    setRenamingId(id);
    setRenameValue(currentName);
    setRenameError(null);
    setColorPickerId(null);
    setConfirmDeleteId(null);
  }

  async function saveRename(id: string) {
    if (busy) return;
    setBusy(true);
    setRenameError(null);

    const result = await renameSubject(id, renameValue);
    setBusy(false);

    if (!result.ok) {
      setRenameError(result.message);
      return;
    }

    setRenamingId(null);
    setRenameValue("");
    setRenameError(null);
  }

  async function handleColorSelect(id: string, swatch: string) {
    if (busy) return;
    setBusy(true);
    setPanelError(null);

    const result = await changeSubjectColor(id, swatch);
    setBusy(false);

    if (!result.ok) {
      setPanelError(result.message);
      return;
    }
    setColorPickerId(null);
  }

  async function handleDeleteClick(id: string, mistakeCount: number) {
    if (busy) return;
    setPanelError(null);
    setRenamingId(null);
    setColorPickerId(null);

    if (mistakeCount === 0) {
      setBusy(true);
      const result = await deleteSubject(id);
      setBusy(false);

      if (!result.ok) {
        setPanelError(result.message);
        return;
      }

      if (selectedSubjectId === id) {
        onClearSelectedSubject?.();
      }
      setConfirmDeleteId(null);
      return;
    }

    setConfirmDeleteId((prev) => (prev === id ? null : id));
  }

  async function confirmDeleteBoth(id: string) {
    if (busy) return;
    setBusy(true);
    setPanelError(null);

    const photoPathsToDelete = mistakes
      .filter((m) => m.subjectId === id && m.photoPath)
      .map((m) => m.photoPath as string);

    const result = await deleteSubject(id);
    setBusy(false);

    if (!result.ok) {
      setPanelError(result.message);
      return;
    }

    removeMistakesOfSubject(id);
    if (photoPathsToDelete.length > 0) {
      void removePhotos(photoPathsToDelete);
    }
    if (selectedSubjectId === id) {
      onClearSelectedSubject?.();
    }
    setConfirmDeleteId(null);
  }

  function handlePickStarterSet(key: StarterSetKey) {
    if (busy) return;
    setSelectedSetKey(key);
    setAddLimitNote(null);
    setPanelError(null);
    setView("starter-mode");
  }

  async function handleAddStarterSet() {
    if (busy || !selectedSetKey || selectedSetKey === "empty") return;

    setBusy(true);
    setPanelError(null);
    setAddLimitNote(null);

    const result = await applyStarterSet(selectedSetKey, "add");
    setBusy(false);

    if (!result.ok) {
      setPanelError(result.message);
      return;
    }

    if (result.skippedLimit && result.addedCount === 0) {
      setAddLimitNote(
        "Maximum 30 subjects reached. No subjects could be added.",
      );
      return;
    }

    onClose();
    triggerUpdatedToast(
      result.skippedLimit
        ? "Subjects updated (max 30 reached)"
        : "Subjects updated",
    );
  }

  async function handleConfirmReplaceStarterSet() {
    if (busy || !selectedSetKey) return;

    setBusy(true);
    setPanelError(null);

    const photoPathsToDelete = mistakes
      .filter((m) => m.photoPath)
      .map((m) => m.photoPath as string);

    const result = await applyStarterSet(selectedSetKey, "replace");
    setBusy(false);

    if (!result.ok) {
      setPanelError(result.message);
      return;
    }

    clearAllMistakes();
    if (photoPathsToDelete.length > 0) {
      void removePhotos(photoPathsToDelete);
    }
    onClearSelectedSubject?.();
    onClose();
    triggerUpdatedToast("Subjects updated");
  }

  const chosenSetTitle =
    STARTER_SETS.find((s) => s.key === selectedSetKey)?.title ?? "";

  const headerTitle =
    view === "list"
      ? "Manage subjects"
      : view === "starter-pick"
        ? "Change starting set"
        : chosenSetTitle || "Change starting set";

  return (
    <>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-subjects-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !busy) {
              onClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1E1B4B]/40 sm:items-center sm:p-4"
        >
          <div className="flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[16px] border border-[#E5E7EB] bg-[#FFFFFF] shadow-[0_8px_32px_rgba(30,27,75,0.16)] sm:max-w-[560px] sm:rounded-[16px]">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                {view !== "list" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setAddLimitNote(null);
                      setPanelError(null);
                      if (view === "starter-pick") setView("list");
                      else if (view === "starter-mode") setView("starter-pick");
                      else if (view === "starter-replace-confirm")
                        setView("starter-mode");
                    }}
                    className="inline-flex min-h-[48px] cursor-pointer items-center pr-2 text-sm font-medium text-[#4338CA] hover:text-[#3730A3] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Back
                  </button>
                )}
                <h2
                  id="manage-subjects-title"
                  className="text-lg font-semibold text-[#1E1B4B]"
                >
                  {headerTitle}
                </h2>
              </div>

              <motion.button
                type="button"
                disabled={busy}
                whileTap={busy ? undefined : { scale: 0.94 }}
                transition={{ duration: 0.1 }}
                onClick={onClose}
                aria-label="Close manage subjects"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#F8F7FF] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>

            {panelError && (
              <div className="border-b border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 sm:px-6">
                <p className="text-xs font-medium text-[#DC2626]">
                  {panelError}
                </p>
              </div>
            )}

            {view === "list" && (
              <>
                <div className="flex-1 overflow-y-auto px-4 py-3 sm:px-6">
                  {subjects.length === 0 ? (
                    <p className="py-6 text-center text-sm text-[#6B7280]">
                      No subjects yet. Add your first subject below.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#E5E7EB]">
                      {subjects.map((subject) => {
                        const mistakeCount = mistakes.filter(
                          (m) => m.subjectId === subject.id,
                        ).length;
                        const isRenaming = renamingId === subject.id;
                        const isPickingColor = colorPickerId === subject.id;
                        const isConfirmingDelete =
                          confirmDeleteId === subject.id;

                        return (
                          <li key={subject.id} className="py-3">
                            {isRenaming ? (
                              <div className="space-y-2">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                  <input
                                    type="text"
                                    value={renameValue}
                                    disabled={busy}
                                    onChange={(e) => {
                                      setRenameValue(e.target.value);
                                      if (renameError) setRenameError(null);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        void saveRename(subject.id);
                                      }
                                    }}
                                    maxLength={30}
                                    autoFocus
                                    className="min-h-[48px] flex-1 rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1B4B] focus:border-[#4338CA] focus:outline-none disabled:opacity-60"
                                  />
                                  <div className="flex items-center gap-2">
                                    <motion.button
                                      type="button"
                                      disabled={busy}
                                      whileTap={busy ? undefined : { scale: 0.97 }}
                                      transition={{ duration: 0.1 }}
                                      onClick={() => void saveRename(subject.id)}
                                      className="min-h-[48px] flex-1 cursor-pointer rounded-[12px] bg-[#4338CA] px-4 text-sm font-semibold text-[#FFFFFF] hover:bg-[#3730A3] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                                    >
                                      Save
                                    </motion.button>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => {
                                        setRenamingId(null);
                                        setRenameError(null);
                                      }}
                                      className="min-h-[48px] cursor-pointer px-3 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                                {renameError && (
                                  <p className="text-xs font-medium text-[#DC2626]">
                                    {renameError}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="h-3 w-3 shrink-0 rounded-full"
                                    style={{ backgroundColor: subject.color }}
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[#1E1B4B]">
                                      {subject.name}
                                    </p>
                                    <p className="text-xs text-[#6B7280]">
                                      {mistakeCount}{" "}
                                      {mistakeCount === 1
                                        ? "mistake"
                                        : "mistakes"}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center">
                                  <motion.button
                                    type="button"
                                    disabled={busy}
                                    whileTap={busy ? undefined : { scale: 0.92 }}
                                    transition={{ duration: 0.1 }}
                                    onClick={() =>
                                      startRename(subject.id, subject.name)
                                    }
                                    aria-label={`Rename ${subject.name}`}
                                    title="Rename"
                                    className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#F8F7FF] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    <Pencil
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </motion.button>

                                  <motion.button
                                    type="button"
                                    disabled={busy}
                                    whileTap={busy ? undefined : { scale: 0.92 }}
                                    transition={{ duration: 0.1 }}
                                    onClick={() => {
                                      setPanelError(null);
                                      setColorPickerId((prev) =>
                                        prev === subject.id ? null : subject.id,
                                      );
                                      setRenamingId(null);
                                      setConfirmDeleteId(null);
                                    }}
                                    aria-label={`Change colour for ${subject.name}`}
                                    title="Colour"
                                    className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#F8F7FF] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    <Palette
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </motion.button>

                                  <motion.button
                                    type="button"
                                    disabled={busy}
                                    whileTap={busy ? undefined : { scale: 0.92 }}
                                    transition={{ duration: 0.1 }}
                                    onClick={() =>
                                      void handleDeleteClick(
                                        subject.id,
                                        mistakeCount,
                                      )
                                    }
                                    aria-label={`Delete ${subject.name}`}
                                    title="Delete"
                                    className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-[12px] text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#EF4444] disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    <Trash2
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </motion.button>
                                </div>
                              </div>
                            )}

                            {isPickingColor && (
                              <div className="mt-2 grid grid-cols-5 gap-2 rounded-[12px] border border-[#E5E7EB] bg-[#F8F7FF] p-2.5">
                                {SUBJECT_COLORS.map((swatch) => {
                                  const isCurrent =
                                    subject.color.toUpperCase() ===
                                    swatch.toUpperCase();
                                  return (
                                    <motion.button
                                      key={swatch}
                                      type="button"
                                      disabled={busy}
                                      whileTap={
                                        busy ? undefined : { scale: 0.92 }
                                      }
                                      transition={{ duration: 0.1 }}
                                      onClick={() =>
                                        void handleColorSelect(
                                          subject.id,
                                          swatch,
                                        )
                                      }
                                      aria-label={`Select colour ${swatch}`}
                                      className="flex min-h-[48px] cursor-pointer items-center justify-center rounded-[12px] hover:bg-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                      <span
                                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E7EB]"
                                        style={{ backgroundColor: swatch }}
                                      >
                                        {isCurrent && (
                                          <Check
                                            className="h-4 w-4 text-[#FFFFFF]"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </span>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            )}

                            {isConfirmingDelete && (
                              <div className="mt-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] p-3">
                                <p className="text-sm font-medium text-[#1E1B4B]">
                                  This subject has {mistakeCount}{" "}
                                  {mistakeCount === 1 ? "mistake" : "mistakes"}.
                                  Delete the subject and its mistakes?
                                </p>
                                <div className="mt-2.5 flex items-center gap-2">
                                  <motion.button
                                    type="button"
                                    disabled={busy}
                                    whileTap={
                                      busy ? undefined : { scale: 0.97 }
                                    }
                                    transition={{ duration: 0.1 }}
                                    onClick={() =>
                                      void confirmDeleteBoth(subject.id)
                                    }
                                    className="min-h-[48px] cursor-pointer rounded-[12px] bg-[#EF4444] px-4 text-sm font-semibold text-[#FFFFFF] hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    Delete both
                                  </motion.button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="min-h-[48px] cursor-pointer px-3 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="border-t border-[#E5E7EB] p-4 sm:px-6">
                  {isAdding ? (
                    <InlineAddSubjectBox
                      onAdded={() => setIsAdding(false)}
                      onCancel={() => setIsAdding(false)}
                    />
                  ) : (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <motion.button
                        type="button"
                        disabled={busy}
                        whileTap={busy ? undefined : { scale: 0.98 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => {
                          setPanelError(null);
                          setIsAdding(true);
                        }}
                        className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-dashed border-[#4338CA] bg-[#F8F7FF] px-4 text-sm font-semibold text-[#4338CA] hover:bg-[#EEF2FF] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Add subject</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        disabled={busy}
                        whileTap={busy ? undefined : { scale: 0.98 }}
                        transition={{ duration: 0.1 }}
                        onClick={() => {
                          setPanelError(null);
                          setIsAdding(false);
                          setView("starter-pick");
                        }}
                        className="flex min-h-[48px] flex-1 cursor-pointer items-center justify-center rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] px-4 text-sm font-semibold text-[#1E1B4B] hover:border-[#4338CA]/40 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Change starting set
                      </motion.button>
                    </div>
                  )}
                </div>
              </>
            )}

            {view === "starter-pick" && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <StarterSetCards
                  onSelect={handlePickStarterSet}
                  columns="panel"
                  disabled={busy}
                />
              </div>
            )}

            {view === "starter-mode" && selectedSetKey && (
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                <h3 className="text-base font-semibold text-[#1E1B4B]">
                  How do you want to use this set?
                </h3>

                <div className="space-y-3">
                  <div>
                    <motion.button
                      type="button"
                      disabled={busy || selectedSetKey === "empty"}
                      whileTap={
                        busy || selectedSetKey === "empty"
                          ? undefined
                          : { scale: 0.98 }
                      }
                      transition={{ duration: 0.1 }}
                      onClick={() => void handleAddStarterSet()}
                      className={`min-h-[48px] w-full rounded-[12px] px-4 py-3 text-left text-sm font-semibold transition-colors ${
                        busy || selectedSetKey === "empty"
                          ? "cursor-not-allowed bg-[#4338CA]/40 text-[#FFFFFF]"
                          : "cursor-pointer bg-[#4338CA] text-[#FFFFFF] hover:bg-[#3730A3]"
                      }`}
                    >
                      Add to my subjects
                    </motion.button>
                    <p className="mt-1.5 text-xs text-[#6B7280]">
                      Keeps all your subjects and mistakes. Only new subjects
                      are added.
                    </p>
                    {selectedSetKey === "empty" && (
                      <p className="mt-1 text-xs font-medium text-[#6B7280]">
                        Nothing to add. Use Replace to start empty.
                      </p>
                    )}
                    {addLimitNote && (
                      <p className="mt-1 text-xs font-medium text-[#DC2626]">
                        {addLimitNote}
                      </p>
                    )}
                  </div>

                  <div>
                    <motion.button
                      type="button"
                      disabled={busy}
                      whileTap={busy ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.1 }}
                      onClick={() => {
                        setPanelError(null);
                        setView("starter-replace-confirm");
                      }}
                      className="min-h-[48px] w-full cursor-pointer rounded-[12px] border border-[#EF4444] bg-[#FFFFFF] px-4 py-3 text-left text-sm font-semibold text-[#EF4444] transition-colors hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Replace my subjects
                    </motion.button>
                    <p className="mt-1.5 text-xs text-[#6B7280]">
                      Removes your current subjects and all their mistakes.
                    </p>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setPanelError(null);
                      setView("list");
                    }}
                    className="inline-flex min-h-[48px] cursor-pointer items-center px-1 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {view === "starter-replace-confirm" && selectedSetKey && (
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] p-4">
                  <p className="text-sm font-medium text-[#1E1B4B]">
                    This will remove {subjects.length}{" "}
                    {subjects.length === 1 ? "subject" : "subjects"} and{" "}
                    {mistakes.length}{" "}
                    {mistakes.length === 1 ? "mistake" : "mistakes"}. This
                    cannot be undone.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    disabled={busy}
                    whileTap={busy ? undefined : { scale: 0.97 }}
                    transition={{ duration: 0.1 }}
                    onClick={() => void handleConfirmReplaceStarterSet()}
                    className="min-h-[48px] cursor-pointer rounded-[12px] bg-[#EF4444] px-4 text-sm font-semibold text-[#FFFFFF] hover:bg-[#DC2626] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy ? "Replacing..." : "Replace everything"}
                  </motion.button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setPanelError(null);
                      setView("starter-mode");
                    }}
                    className="min-h-[48px] cursor-pointer px-4 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <SuccessMessage visible={showToast} message={toastMessage} />
    </>
  );
}
