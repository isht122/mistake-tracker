export interface Subject {
  id: string;
  name: string;
  color: string;
}

export type MistakeReason =
  | "Silly mistake"
  | "Concept not clear"
  | "Calculation error"
  | "Misread question";

export const MISTAKE_REASONS: MistakeReason[] = [
  "Silly mistake",
  "Concept not clear",
  "Calculation error",
  "Misread question",
];

export type ReviewDuration = "7 days" | "14 days" | "1 month" | "3 months";

export type ReviewGap =
  | "every 1 day"
  | "every 2 days"
  | "every 3 days"
  | "every 7 days";

export interface ReviewPlan {
  gap: ReviewGap;
  duration: ReviewDuration;
}

export type MistakeStatus = "active" | "completed";

export type ReviewResult = "got_it" | "still_confused";

export type ReviewOutcome =
  | { outcome: "scheduled"; nextReviewDate: string }
  | { outcome: "completed" };

export interface Mistake {
  id: string;
  subjectId: string;
  text: string;
  correctAnswer?: string;
  reason?: MistakeReason;
  photoPath: string | null;
  planDuration: ReviewDuration;
  planGap: ReviewGap;
  createdAt: string;
  nextReviewDate: string;
  planEndDate: string;
  status: MistakeStatus;
  reviewCount: number;
  lastReviewedAt: string | null;
}

export interface NewMistakeInput {
  subjectId: string;
  text: string;
  correctAnswer?: string;
  reason?: MistakeReason;
  photoBlob?: Blob;
  planDuration: ReviewDuration;
  planGap: ReviewGap;
}

export interface UpdateMistakeInput {
  subjectId: string;
  text: string;
  correctAnswer: string | null;
  reason: MistakeReason | null;
  newPhotoBlob?: Blob | null;
  removePhoto?: boolean;
}
