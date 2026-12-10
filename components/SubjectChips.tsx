"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import InlineAddSubjectBox from "@/components/InlineAddSubjectBox";
import { LIGHT_SUBJECT_COLORS } from "@/data/starterSets";
import { useSubjects } from "@/lib/SubjectsContext";

interface SubjectChipsProps {
  selectedSubject: string | null;
  onSelect: (subjectId: string) => void;
}

export default function SubjectChips({
  selectedSubject,
  onSelect,
}: SubjectChipsProps) {
  const { subjects } = useSubjects();
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="space-y-3">
      {subjects.length === 0 && (
        <p className="text-sm text-muted">Add your first subject to begin</p>
      )}

      <div
        role="radiogroup"
        aria-label="Subject"
        className={`flex flex-wrap gap-2 ${
          subjects.length > 12 ? "max-h-[160px] overflow-y-auto pr-1" : ""
        }`}
      >
        {subjects.map((subject) => {
          const isSelected = selectedSubject === subject.id;
          const isLightColor = LIGHT_SUBJECT_COLORS.has(
            subject.color.toUpperCase(),
          );

          return (
            <motion.button
              key={subject.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.1 }}
              onClick={() => onSelect(subject.id)}
              style={{
                backgroundColor: isSelected
                  ? subject.color
                  : `color-mix(in srgb, ${subject.color} var(--subject-tint-pct), transparent)`,
                borderColor: isSelected
                  ? subject.color
                  : `color-mix(in srgb, ${subject.color} 32%, transparent)`,
                color: isSelected
                  ? isLightColor
                    ? "var(--on-light-chip)"
                    : "#FFFFFF"
                  : "var(--ink)",
              }}
              className="inline-flex min-h-[48px] max-w-full cursor-pointer items-center gap-2 rounded-[12px] border px-3.5 text-sm font-medium transition-colors"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: isSelected
                    ? isLightColor
                      ? "var(--on-light-chip)"
                      : "#FFFFFF"
                    : subject.color,
                }}
              />
              <span className="truncate">{subject.name}</span>
            </motion.button>
          );
        })}

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={{ duration: 0.1 }}
          onClick={() => setIsAdding(true)}
          className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-dashed border-brand-text bg-app px-3.5 text-sm font-medium text-brand-text transition-colors hover:bg-brand-tint"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add subject</span>
        </motion.button>
      </div>

      {isAdding && (
        <InlineAddSubjectBox
          onAdded={(subjectId) => {
            onSelect(subjectId);
            setIsAdding(false);
          }}
          onCancel={() => setIsAdding(false)}
        />
      )}
    </div>
  );
}
