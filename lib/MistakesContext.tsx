"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/lib/AuthContext";
import {
  addDaysToDateKey,
  calculatePlanEndDateKey,
  dbToDuration,
  dbToGap,
  durationToDb,
  gapToDays,
  previewGotItOutcome,
  toLocalDateKey,
} from "@/lib/dates";
import { removePhotos, uploadPhoto } from "@/lib/photos";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type {
  Mistake,
  MistakeReason,
  MistakeStatus,
  NewMistakeInput,
  ReviewOutcome,
  ReviewResult,
  UpdateMistakeInput,
} from "@/lib/types";

const LOAD_ERROR_MESSAGE =
  "Could not load your data. Please check your internet and try again.";

interface DbMistakeRow {
  id: string;
  subject_id: string;
  text: string;
  correct_answer: string | null;
  reason: string | null;
  photo_path: string | null;
  plan_gap_days: number;
  plan_duration_value: number;
  plan_duration_unit: string;
  plan_end_date: string;
  next_review_date: string;
  status: MistakeStatus;
  review_count: number;
  last_reviewed_at: string | null;
  created_at: string;
}

type AddMistakeResult =
  | { ok: true; mistake: Mistake }
  | { ok: false; message: string };

type ReviewMistakeResult =
  | { ok: true; outcome: ReviewOutcome }
  | { ok: false; message: string };

type UpdateMistakeResult =
  | { ok: true; mistake: Mistake }
  | { ok: false; message: string };

type DeleteMistakeResult = { ok: true } | { ok: false; message: string };

type StatusMutationResult = { ok: true } | { ok: false; message: string };

interface MistakesContextValue {
  mistakes: Mistake[];
  loading: boolean;
  loadError: string | null;
  retry: () => void;
  addMistake: (input: NewMistakeInput) => Promise<AddMistakeResult>;
  updateMistake: (
    id: string,
    changes: UpdateMistakeInput,
  ) => Promise<UpdateMistakeResult>;
  deleteMistake: (id: string) => Promise<DeleteMistakeResult>;
  reviewMistake: (
    id: string,
    result: ReviewResult,
  ) => Promise<ReviewMistakeResult>;
  markMistakeDone: (id: string) => Promise<StatusMutationResult>;
  reopenMistake: (id: string) => Promise<StatusMutationResult>;
  removeMistakesOfSubject: (subjectId: string) => void;
  clearAllMistakes: () => void;
}

const MistakesContext = createContext<MistakesContextValue | undefined>(
  undefined,
);

function mapDbRowToMistake(row: DbMistakeRow): Mistake {
  return {
    id: row.id,
    subjectId: row.subject_id,
    text: row.text,
    ...(row.correct_answer ? { correctAnswer: row.correct_answer } : {}),
    ...(row.reason ? { reason: row.reason as MistakeReason } : {}),
    photoPath: row.photo_path ?? null,
    planDuration: dbToDuration(row.plan_duration_value, row.plan_duration_unit),
    planGap: dbToGap(row.plan_gap_days),
    createdAt: row.created_at,
    nextReviewDate: row.next_review_date,
    planEndDate: row.plan_end_date,
    status: row.status,
    reviewCount: row.review_count,
    lastReviewedAt: row.last_reviewed_at,
  };
}

function mapSaveMistakeError(error: {
  code?: string;
  message?: string;
} | null | undefined): string {
  if (error?.code === "23514") {
    return "That is too long. Please shorten it and try again.";
  }

  const message = (error?.message ?? "").toLowerCase();
  if (
    error?.code === "23503" ||
    error?.code === "42501" ||
    message.includes("foreign key") ||
    message.includes("row-level security") ||
    message.includes("policy")
  ) {
    return "This subject is no longer available. Please choose another subject.";
  }

  return "Could not save. Please check your internet and try again.";
}

export function MistakesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const activeUserIdRef = useRef<string | null>(user?.id ?? null);
  activeUserIdRef.current = user?.id ?? null;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isStale = useCallback(
    (expectedUserId: string) =>
      !mountedRef.current || activeUserIdRef.current !== expectedUserId,
    [],
  );

  const loadMistakes = useCallback(async () => {
    const currentUserId = user?.id ?? null;
    if (!currentUserId) {
      setMistakes([]);
      setLoading(false);
      setLoadError(null);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoadError(LOAD_ERROR_MESSAGE);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);

    try {
      // PAGINATION LATER
      const { data, error } = await supabase
        .from("mistakes")
        .select("*")
        .eq("user_id", currentUserId)
        .order("created_at", { ascending: false })
        .limit(1000);

      if (isStale(currentUserId)) return;

      if (error) {
        setLoadError(LOAD_ERROR_MESSAGE);
        setLoading(false);
        return;
      }

      setMistakes(((data ?? []) as DbMistakeRow[]).map(mapDbRowToMistake));
      setLoading(false);
    } catch {
      if (isStale(currentUserId)) return;
      setLoadError(LOAD_ERROR_MESSAGE);
      setLoading(false);
    }
  }, [user?.id, isStale]);

  useEffect(() => {
    void loadMistakes();
  }, [loadMistakes]);

  function retry() {
    void loadMistakes();
  }

  async function addMistake(
    input: NewMistakeInput,
  ): Promise<AddMistakeResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    let uploadedPath: string | null = null;

    if (input.photoBlob) {
      try {
        uploadedPath = await uploadPhoto(currentUserId, input.photoBlob);
      } catch {
        return {
          ok: false,
          message:
            "Could not upload the photo. Please check your internet and try again.",
        };
      }
    }

    const now = new Date();
    const gapDays = gapToDays(input.planGap);
    const durationDb = durationToDb(input.planDuration);
    const nextReviewDate = addDaysToDateKey(gapDays, now);
    const planEndDate = calculatePlanEndDateKey(now, input.planDuration);

    try {
      const { data, error } = await supabase
        .from("mistakes")
        .insert({
          user_id: currentUserId,
          subject_id: input.subjectId,
          text: input.text,
          correct_answer: input.correctAnswer ?? null,
          reason: input.reason ?? null,
          photo_path: uploadedPath,
          plan_gap_days: gapDays,
          plan_duration_value: durationDb.value,
          plan_duration_unit: durationDb.unit,
          plan_end_date: planEndDate,
          next_review_date: nextReviewDate,
          status: "active",
          review_count: 0,
        })
        .select("*")
        .single();

      if (isStale(currentUserId)) {
        if (uploadedPath) {
          void removePhotos([uploadedPath]);
        }
        return {
          ok: false,
          message: "Could not save. Please check your internet and try again.",
        };
      }

      if (error || !data) {
        if (uploadedPath) {
          void removePhotos([uploadedPath]);
        }
        return { ok: false, message: mapSaveMistakeError(error) };
      }

      const savedMistake = mapDbRowToMistake(data as DbMistakeRow);
      setMistakes((prev) => [savedMistake, ...prev]);
      return { ok: true, mistake: savedMistake };
    } catch {
      if (uploadedPath) {
        void removePhotos([uploadedPath]);
      }
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function reviewMistake(
    id: string,
    result: ReviewResult,
  ): Promise<ReviewMistakeResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    const target = mistakes.find((m) => m.id === id);

    if (!currentUserId || !supabase || !target) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    const now = new Date();
    const todayKey = toLocalDateKey(now);

    let nextDate: string;
    let nextStatus: MistakeStatus;
    let outcome: ReviewOutcome;

    if (result === "still_confused") {
      nextDate = addDaysToDateKey(1, now);
      nextStatus = "active";
      outcome = { outcome: "scheduled", nextReviewDate: nextDate };
    } else {
      const preview = previewGotItOutcome(target, now);
      nextDate = preview.completes ? target.nextReviewDate : preview.nextDateKey;
      nextStatus = preview.completes ? "completed" : "active";
      outcome = preview.completes
        ? { outcome: "completed" }
        : { outcome: "scheduled", nextReviewDate: preview.nextDateKey };
    }

    try {
      const { data, error } = await supabase
        .from("mistakes")
        .update({
          next_review_date: nextDate,
          status: nextStatus,
          review_count: target.reviewCount + 1,
          last_reviewed_at: todayKey,
        })
        .eq("id", id)
        .eq("user_id", currentUserId)
        .select("*")
        .single();

      if (isStale(currentUserId)) {
        return {
          ok: false,
          message: "Could not save. Please check your internet and try again.",
        };
      }

      if (error || !data) {
        return {
          ok: false,
          message: "Could not save. Please check your internet and try again.",
        };
      }

      const updatedMistake = mapDbRowToMistake(data as DbMistakeRow);
      setMistakes((prev) =>
        prev.map((m) => (m.id === id ? updatedMistake : m)),
      );
      return { ok: true, outcome };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function updateMistake(
    id: string,
    changes: UpdateMistakeInput,
  ): Promise<UpdateMistakeResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    const existing = mistakes.find((m) => m.id === id);
    const oldPhotoPath = existing?.photoPath ?? null;

    let newUploadedPath: string | null = null;
    if (changes.newPhotoBlob) {
      try {
        newUploadedPath = await uploadPhoto(
          currentUserId,
          changes.newPhotoBlob,
        );
      } catch {
        return {
          ok: false,
          message:
            "Could not upload the photo. Please check your internet and try again.",
        };
      }
    }

    const trimmedText = changes.text.trim();
    const trimmedCorrect =
      changes.correctAnswer && changes.correctAnswer.trim()
        ? changes.correctAnswer.trim()
        : null;

    const updatePayload: {
      subject_id: string;
      text: string;
      correct_answer: string | null;
      reason: MistakeReason | null;
      photo_path?: string | null;
    } = {
      subject_id: changes.subjectId,
      text: trimmedText,
      correct_answer: trimmedCorrect,
      reason: changes.reason ?? null,
    };

    if (newUploadedPath) {
      updatePayload.photo_path = newUploadedPath;
    } else if (changes.removePhoto) {
      updatePayload.photo_path = null;
    }

    try {
      const { data, error } = await supabase
        .from("mistakes")
        .update(updatePayload)
        .eq("id", id)
        .eq("user_id", currentUserId)
        .select("*")
        .single();

      if (isStale(currentUserId)) {
        if (newUploadedPath) {
          void removePhotos([newUploadedPath]);
        }
        return {
          ok: false,
          message: "Could not save. Please check your internet and try again.",
        };
      }

      if (error || !data) {
        if (newUploadedPath) {
          void removePhotos([newUploadedPath]);
        }
        return { ok: false, message: mapSaveMistakeError(error) };
      }

      if (
        (newUploadedPath || changes.removePhoto) &&
        oldPhotoPath &&
        oldPhotoPath !== newUploadedPath
      ) {
        void removePhotos([oldPhotoPath]);
      }

      const updatedMistake = mapDbRowToMistake(data as DbMistakeRow);
      setMistakes((prev) =>
        prev.map((m) => (m.id === id ? updatedMistake : m)),
      );
      return { ok: true, mistake: updatedMistake };
    } catch {
      if (newUploadedPath) {
        void removePhotos([newUploadedPath]);
      }
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function deleteMistake(id: string): Promise<DeleteMistakeResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not delete. Please check your internet and try again.",
      };
    }

    const oldPhotoPath = mistakes.find((m) => m.id === id)?.photoPath ?? null;

    try {
      const { error } = await supabase
        .from("mistakes")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUserId);

      if (isStale(currentUserId)) {
        return {
          ok: false,
          message: "Could not delete. Please check your internet and try again.",
        };
      }

      if (error) {
        return {
          ok: false,
          message: "Could not delete. Please check your internet and try again.",
        };
      }

      setMistakes((prev) => prev.filter((m) => m.id !== id));
      if (oldPhotoPath) {
        void removePhotos([oldPhotoPath]);
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: "Could not delete. Please check your internet and try again.",
      };
    }
  }

  async function markMistakeDone(id: string): Promise<StatusMutationResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    const target = mistakes.find((m) => m.id === id);

    if (!currentUserId || !supabase || !target) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    try {
      const { data, error } = await supabase
        .from("mistakes")
        .update({ status: "completed" })
        .eq("id", id)
        .eq("user_id", currentUserId)
        .select("*")
        .single();

      if (isStale(currentUserId) || error || !data) {
        return {
          ok: false,
          message: "Could not save. Please check your internet and try again.",
        };
      }

      const updatedMistake = mapDbRowToMistake(data as DbMistakeRow);
      setMistakes((prev) =>
        prev.map((m) => (m.id === id ? updatedMistake : m)),
      );
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function reopenMistake(id: string): Promise<StatusMutationResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    const target = mistakes.find((m) => m.id === id);

    if (!currentUserId || !supabase || !target) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    const now = new Date();
    const gapDays = gapToDays(target.planGap);
    const nextReviewDate = addDaysToDateKey(gapDays, now);
    const planEndDate = calculatePlanEndDateKey(now, target.planDuration);

    try {
      const { data, error } = await supabase
        .from("mistakes")
        .update({
          status: "active",
          next_review_date: nextReviewDate,
          plan_end_date: planEndDate,
        })
        .eq("id", id)
        .eq("user_id", currentUserId)
        .select("*")
        .single();

      if (isStale(currentUserId) || error || !data) {
        return {
          ok: false,
          message: "Could not save. Please check your internet and try again.",
        };
      }

      const updatedMistake = mapDbRowToMistake(data as DbMistakeRow);
      setMistakes((prev) =>
        prev.map((m) => (m.id === id ? updatedMistake : m)),
      );
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  function removeMistakesOfSubject(subjectId: string) {
    setMistakes((prev) => prev.filter((m) => m.subjectId !== subjectId));
  }

  function clearAllMistakes() {
    setMistakes([]);
  }

  return (
    <MistakesContext.Provider
      value={{
        mistakes,
        loading,
        loadError,
        retry,
        addMistake,
        updateMistake,
        deleteMistake,
        reviewMistake,
        markMistakeDone,
        reopenMistake,
        removeMistakesOfSubject,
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
