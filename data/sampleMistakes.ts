import { addDaysToDateKey, calculatePlanEndDateKey } from "@/lib/dates";
import type { Mistake, MistakeReason, ReviewDuration, ReviewGap, Subject } from "@/lib/types";

interface SampleMistakeTemplate {
  id: string;
  subjectName: string;
  text: string;
  correctAnswer?: string;
  reason: MistakeReason;
  planDuration: ReviewDuration;
  planGap: ReviewGap;
  createdDaysAgo: number;
  nextReviewOffsetDays: number;
  reviewCount: number;
  lastReviewedDaysAgo: number | null;
}

const SAMPLE_TEMPLATES: SampleMistakeTemplate[] = [
  {
    id: "sample-1",
    subjectName: "Physics",
    text: "Forgot the negative sign in F = -kx when calculating spring restoring force.",
    correctAnswer:
      "F = -kx, so at x = +0.2 m, F = -10 N (opposite to displacement).",
    reason: "Calculation error",
    planDuration: "1 month",
    planGap: "every 3 days",
    createdDaysAgo: 5,
    nextReviewOffsetDays: -2,
    reviewCount: 1,
    lastReviewedDaysAgo: 5,
  },
  {
    id: "sample-2",
    subjectName: "Maths",
    text: "Dropped the + C constant when integrating an indefinite integral.",
    correctAnswer: "Integral of 2x dx = x^2 + C.",
    reason: "Silly mistake",
    planDuration: "14 days",
    planGap: "every 2 days",
    createdDaysAgo: 3,
    nextReviewOffsetDays: -1,
    reviewCount: 0,
    lastReviewedDaysAgo: null,
  },
  {
    id: "sample-3",
    subjectName: "Chemistry",
    text: "Mixed up oxidation and reduction at the anode and cathode in a galvanic cell.",
    correctAnswer:
      "Oxidation always happens at the anode (AN OX); reduction at the cathode (RED CAT).",
    reason: "Concept not clear",
    planDuration: "14 days",
    planGap: "every 3 days",
    createdDaysAgo: 13,
    nextReviewOffsetDays: 0,
    reviewCount: 3,
    lastReviewedDaysAgo: 3,
  },
  {
    id: "sample-4",
    subjectName: "Biology",
    text: "Answered with mitosis instead of meiosis because I skipped the word 'gametes' in the prompt.",
    correctAnswer: "Gamete formation uses meiosis (halves chromosome number).",
    reason: "Misread question",
    planDuration: "7 days",
    planGap: "every 1 day",
    createdDaysAgo: 1,
    nextReviewOffsetDays: 0,
    reviewCount: 0,
    lastReviewedDaysAgo: null,
  },
  {
    id: "sample-5",
    subjectName: "English",
    text: "Used 'affect' instead of 'effect' as a noun in the essay conclusion.",
    reason: "Silly mistake",
    planDuration: "1 month",
    planGap: "every 3 days",
    createdDaysAgo: 3,
    nextReviewOffsetDays: 0,
    reviewCount: 0,
    lastReviewedDaysAgo: null,
  },
  {
    id: "sample-6",
    subjectName: "Physics",
    text: "Converted cm^2 to m^2 by dividing by 100 instead of 10,000.",
    correctAnswer: "1 m^2 = 100 cm x 100 cm = 10,000 cm^2.",
    reason: "Misread question",
    planDuration: "1 month",
    planGap: "every 2 days",
    createdDaysAgo: 1,
    nextReviewOffsetDays: 1,
    reviewCount: 0,
    lastReviewedDaysAgo: null,
  },
  {
    id: "sample-7",
    subjectName: "Chemistry",
    text: "Forgot to balance oxygen atoms before hydrogen atoms in the combustion equation.",
    reason: "Concept not clear",
    planDuration: "1 month",
    planGap: "every 3 days",
    createdDaysAgo: 1,
    nextReviewOffsetDays: 2,
    reviewCount: 0,
    lastReviewedDaysAgo: null,
  },
  {
    id: "sample-8",
    subjectName: "Maths",
    text: "Distributed the square incorrectly: wrote (a + b)^2 = a^2 + b^2 instead of a^2 + 2ab + b^2.",
    correctAnswer: "(a + b)^2 = a^2 + 2ab + b^2.",
    reason: "Calculation error",
    planDuration: "3 months",
    planGap: "every 7 days",
    createdDaysAgo: 3,
    nextReviewOffsetDays: 4,
    reviewCount: 0,
    lastReviewedDaysAgo: null,
  },
];

export function createSampleMistakes(subjects: Subject[]): Mistake[] {
  const now = new Date();
  const subjectByName = new Map(
    subjects.map((s) => [s.name.trim().toLowerCase(), s.id]),
  );

  const daysAgo = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

  const result: Mistake[] = [];

  for (const template of SAMPLE_TEMPLATES) {
    const subjectId = subjectByName.get(template.subjectName.toLowerCase());
    if (!subjectId) continue;

    const createdDate = daysAgo(template.createdDaysAgo);

    result.push({
      id: template.id,
      subjectId,
      text: template.text,
      ...(template.correctAnswer
        ? { correctAnswer: template.correctAnswer }
        : {}),
      reason: template.reason,
      planDuration: template.planDuration,
      planGap: template.planGap,
      createdAt: createdDate.toISOString(),
      nextReviewDate: addDaysToDateKey(template.nextReviewOffsetDays, now),
      planEndDate: calculatePlanEndDateKey(createdDate, template.planDuration),
      status: "active",
      reviewCount: template.reviewCount,
      lastReviewedAt:
        template.lastReviewedDaysAgo !== null
          ? addDaysToDateKey(-template.lastReviewedDaysAgo, now)
          : null,
      isSample: true,
    });
  }

  return result;
}
