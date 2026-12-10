"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useSubjects } from "@/lib/SubjectsContext";

interface InlineAddSubjectBoxProps {
  onAdded?: (subjectId: string) => void;
  onCancel: () => void;
}

export default function InlineAddSubjectBox({
  onAdded,
  onCancel,
}: InlineAddSubjectBoxProps) {
  const { addSubject } = useSubjects();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirmAdd() {
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    const result = await addSubject(name);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.message);
      return;
    }

    setName("");
    setError(null);
    onAdded?.(result.subject.id);
  }

  return (
    <div className="rounded-[12px] border border-line bg-app p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          value={name}
          disabled={submitting}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleConfirmAdd();
            }
          }}
          placeholder="Type subject name"
          maxLength={30}
          autoFocus
          className="min-h-[48px] flex-1 rounded-[12px] border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-muted focus:border-brand-text focus:ring-2 focus:ring-ring focus:outline-none disabled:opacity-60"
        />

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            disabled={submitting}
            whileTap={submitting ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.1 }}
            onClick={() => void handleConfirmAdd()}
            className="min-h-[48px] flex-1 cursor-pointer rounded-[12px] bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
          >
            {submitting ? "Adding..." : "Add"}
          </motion.button>

          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="min-h-[48px] cursor-pointer px-3 text-sm font-medium text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-1.5 text-xs font-medium text-danger-text">{error}</p>
      )}
    </div>
  );
}
