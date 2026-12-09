"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import InlineAddSubjectBox from "@/components/InlineAddSubjectBox";
import { useSubjects } from "@/lib/SubjectsContext";

const LIGHT_COLORS = new Set(["#F59E0B", "#84CC16"]);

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
        <p className="text-sm text-[#6B7280]">Add your first subject to begin</p>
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
          const isLightColor = LIGHT_COLORS.has(subject.color.toUpperCase());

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
                  : `${subject.color}12`,
                borderColor: isSelected
                  ? subject.color
                  : `${subject.color}40`,
                color: isSelected
                  ? isLightColor
                    ? "#1E1B4B"
                    : "#FFFFFF"
                  : "#1E1B4B",
              }}
              className="inline-flex min-h-[48px] max-w-full cursor-pointer items-center gap-2 rounded-[12px] border px-3.5 text-sm font-medium transition-colors"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: isSelected
                    ? isLightColor
                      ? "#1E1B4B"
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
          className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-dashed border-[#4338CA] bg-[#F8F7FF] px-3.5 text-sm font-medium text-[#4338CA] transition-colors hover:bg-[#EEF2FF]"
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
