import { addDaysToDateKey, calculatePlanEndDateKey } from "@/lib/dates";
import type { Mistake } from "@/lib/types";

export function createSampleMistakes(): Mistake[] {
  const now = new Date();

  const daysAgo = (days: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);

  const createdSample1 = daysAgo(5);
  const createdSample2 = daysAgo(3);
  const createdSample3 = daysAgo(13);
  const createdSample4 = daysAgo(1);
  const createdSample5 = daysAgo(3);
  const createdSample6 = daysAgo(1);
  const createdSample7 = daysAgo(1);
  const createdSample8 = daysAgo(3);

  return [
    {
      id: "sample-1",
      subjectId: "school-physics",
      text: "Forgot the negative sign in F = -kx when calculating spring restoring force.",
      correctAnswer:
        "F = -kx, so at x = +0.2 m, F = -10 N (opposite to displacement).",
      reason: "Calculation error",
      planDuration: "1 month",
      planGap: "every 3 days",
      createdAt: createdSample1.toISOString(),
      nextReviewDate: addDaysToDateKey(-2, now),
      planEndDate: calculatePlanEndDateKey(createdSample1, "1 month"),
      status: "active",
      reviewCount: 1,
      lastReviewedAt: addDaysToDateKey(-5, now),
      isSample: true,
    },
    {
      id: "sample-2",
      subjectId: "school-maths",
      text: "Dropped the + C constant when integrating an indefinite integral.",
      correctAnswer: "Integral of 2x dx = x^2 + C.",
      reason: "Silly mistake",
      planDuration: "14 days",
      planGap: "every 2 days",
      createdAt: createdSample2.toISOString(),
      nextReviewDate: addDaysToDateKey(-1, now),
      planEndDate: calculatePlanEndDateKey(createdSample2, "14 days"),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: true,
    },
    {
      id: "sample-3",
      subjectId: "school-chemistry",
      text: "Mixed up oxidation and reduction at the anode and cathode in a galvanic cell.",
      correctAnswer:
        "Oxidation always happens at the anode (AN OX); reduction at the cathode (RED CAT).",
      reason: "Concept not clear",
      planDuration: "14 days",
      planGap: "every 3 days",
      createdAt: createdSample3.toISOString(),
      nextReviewDate: addDaysToDateKey(0, now),
      planEndDate: calculatePlanEndDateKey(createdSample3, "14 days"),
      status: "active",
      reviewCount: 3,
      lastReviewedAt: addDaysToDateKey(-3, now),
      isSample: true,
    },
    {
      id: "sample-4",
      subjectId: "school-biology",
      text: "Answered with mitosis instead of meiosis because I skipped the word 'gametes' in the prompt.",
      correctAnswer: "Gamete formation uses meiosis (halves chromosome number).",
      reason: "Misread question",
      planDuration: "7 days",
      planGap: "every 1 day",
      createdAt: createdSample4.toISOString(),
      nextReviewDate: addDaysToDateKey(0, now),
      planEndDate: calculatePlanEndDateKey(createdSample4, "7 days"),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: true,
    },
    {
      id: "sample-5",
      subjectId: "school-english",
      text: "Used 'affect' instead of 'effect' as a noun in the essay conclusion.",
      reason: "Silly mistake",
      planDuration: "1 month",
      planGap: "every 3 days",
      createdAt: createdSample5.toISOString(),
      nextReviewDate: addDaysToDateKey(0, now),
      planEndDate: calculatePlanEndDateKey(createdSample5, "1 month"),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: true,
    },
    {
      id: "sample-6",
      subjectId: "school-physics",
      text: "Converted cm^2 to m^2 by dividing by 100 instead of 10,000.",
      correctAnswer: "1 m^2 = 100 cm x 100 cm = 10,000 cm^2.",
      reason: "Misread question",
      planDuration: "1 month",
      planGap: "every 2 days",
      createdAt: createdSample6.toISOString(),
      nextReviewDate: addDaysToDateKey(1, now),
      planEndDate: calculatePlanEndDateKey(createdSample6, "1 month"),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: true,
    },
    {
      id: "sample-7",
      subjectId: "school-chemistry",
      text: "Forgot to balance oxygen atoms before hydrogen atoms in the combustion equation.",
      reason: "Concept not clear",
      planDuration: "1 month",
      planGap: "every 3 days",
      createdAt: createdSample7.toISOString(),
      nextReviewDate: addDaysToDateKey(2, now),
      planEndDate: calculatePlanEndDateKey(createdSample7, "1 month"),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: true,
    },
    {
      id: "sample-8",
      subjectId: "school-maths",
      text: "Distributed the square incorrectly: wrote (a + b)^2 = a^2 + b^2 instead of a^2 + 2ab + b^2.",
      correctAnswer: "(a + b)^2 = a^2 + 2ab + b^2.",
      reason: "Calculation error",
      planDuration: "3 months",
      planGap: "every 7 days",
      createdAt: createdSample8.toISOString(),
      nextReviewDate: addDaysToDateKey(4, now),
      planEndDate: calculatePlanEndDateKey(createdSample8, "3 months"),
      status: "active",
      reviewCount: 0,
      lastReviewedAt: null,
      isSample: true,
    },
  ];
}
