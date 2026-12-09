"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  addDaysToDateKey,
  calculatePlanEndDateKey,
  gapToDays,
  previewGotItOutcome,
  toLocalDateKey,
} from "@/lib/dates";
import { createSampleMistakes } from "@/data/sampleMistakes";
import type {
  Mistake,
  NewMistakeInput,
  ReviewOutcome,
  ReviewResult,
  Subject,
} from "@/lib/types";

interface MistakesContextValue {
  mistakes: Mistake[];
  addMistake: (input: NewMistakeInput) => void;
  reviewMistake: (id: string, result: ReviewResult) => ReviewOutcome;
  loadSampleMistakes: (subjects: Subject[]) => void;
  deleteMistakesBySubject: (subjectId: string) => void;
  clearAllMistakes: () => void;
}

const MistakesContext = createContext<MistakesContextValue | undefined>(
  undefined,
);

export function MistakesProvider({ children }: { children: ReactNode }) {
  const [mistakes, setMistakes] = useState<Mistake[]>([]);

  function loadSampleMistakes(subjects: Subject[]) {
    // BACKEND LATER (Step C)
    setMistakes(createSampleMistakes(subjects));
  }

  function addMistake(input: NewMistakeInput) {
    const now = new Date();
    const newMistake: Mistake = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      subjectId: input.subjectId,
      text: input.text,
      ...(input.correctAnswer ? { correctAnswer: input.correctAnswer } : {}),
      ...(input.reason ? { reason: input.reason } : {}),
      ...(input.photoPreview ? { photoPreview: input.photoPreview } : {}),
      planDuration: input.planDuration,
      planGap: input.planGap,
      createdAt: now.toISOString(),
      nextReviewDate: addDaysToDateKey(gapToDays(input.planGap), now),
      planEndDate: calculatePlanEndDateKey(now, input.planDuration),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: false,
    };

    // BACKEND LATER (Step C)
    setMistakes((prev) => [newMistake, ...prev]);
  }

  function reviewMistake(id: string, result: ReviewResult): ReviewOutcome {
    const now = new Date();
    const todayKey = toLocalDateKey(now);
    const target = mistakes.find((m) => m.id === id);

    if (!target) {
      return { outcome: "scheduled", nextReviewDate: addDaysToDateKey(1, now) };
    }

    if (result === "still_confused") {
      const tomorrowKey = addDaysToDateKey(1, now);
      // BACKEND LATER (Step C)
      setMistakes((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                nextReviewDate: tomorrowKey,
                status: "active",
                reviewCount: m.reviewCount + 1,
                lastReviewedAt: todayKey,
              }
            : m,
        ),
      );
      return { outcome: "scheduled", nextReviewDate: tomorrowKey };
    }

    const { completes, nextDateKey } = previewGotItOutcome(target, now);

    // BACKEND LATER (Step C)
    setMistakes((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              nextReviewDate: completes ? m.nextReviewDate : nextDateKey,
              status: completes ? "completed" : "active",
              reviewCount: m.reviewCount + 1,
              lastReviewedAt: todayKey,
            }
          : m,
      ),
    );

    if (completes) {
      return { outcome: "completed" };
    }
    return { outcome: "scheduled", nextReviewDate: nextDateKey };
  }

  function deleteMistakesBySubject(subjectId: string) {
    // BACKEND LATER (Step C)
    setMistakes((prev) => prev.filter((m) => m.subjectId !== subjectId));
  }

  function clearAllMistakes() {
    // BACKEND LATER (Step C)
    setMistakes([]);
  }

  return (
    <MistakesContext.Provider
      value={{
        mistakes,
        addMistake,
        reviewMistake,
        loadSampleMistakes,
        deleteMistakesBySubject,
        clearAllMistakes,
      }}
    >
      {children}
    </MistakesContext.Provider>
  );
}

export function useMistakes(): MistakesContextValue {
  const context = useContext(MistakesContext);
  if (!context) {
    throw new Error("useMistakes must be used within a MistakesProvider");
  }
  return context;
}
