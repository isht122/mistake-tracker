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
import {
  STARTER_SETS,
  getNextSubjectColor,
  type StarterSetKey,
} from "@/data/starterSets";
import { useAuth } from "@/lib/AuthContext";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Subject } from "@/lib/types";

const MAX_SUBJECTS = 30;
const MAX_NAME_LENGTH = 20;

const LOAD_ERROR_MESSAGE =
  "Could not load your data. Please check your internet and try again.";

type ActionResult = { ok: true } | { ok: false; message: string };

type AddSubjectResult =
  | { ok: true; subject: Subject }
  | { ok: false; message: string };

type StarterSetResult =
  | {
      ok: true;
      subjects: Subject[];
      addedCount: number;
      skippedLimit: boolean;
    }
  | { ok: false; message: string };

interface SubjectsContextValue {
  subjects: Subject[];
  onboarded: boolean;
  loading: boolean;
  loadError: string | null;
  retry: () => void;
  chooseStarterSet: (setName: StarterSetKey) => Promise<StarterSetResult>;
  applyStarterSet: (
    setName: StarterSetKey,
    mode: "add" | "replace",
  ) => Promise<StarterSetResult>;
  addSubject: (name: string) => Promise<AddSubjectResult>;
  renameSubject: (id: string, name: string) => Promise<ActionResult>;
  changeSubjectColor: (id: string, color: string) => Promise<ActionResult>;
  deleteSubject: (id: string) => Promise<ActionResult>;
}

const SubjectsContext = createContext<SubjectsContextValue | undefined>(
  undefined,
);

function normalizeSubjectName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function mapDbError(error: { code?: string } | null | undefined): string {
  if (error?.code === "23505") {
    return "You already have this subject.";
  }
  if (error?.code === "23514") {
    return "Subject name must be 1 to 20 characters.";
  }
  return "Could not save. Please check your internet and try again.";
}

export function SubjectsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [onboarded, setOnboarded] = useState(false);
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

  const loadData = useCallback(async () => {
    const currentUserId = user?.id ?? null;
    if (!currentUserId) {
      setSubjects([]);
      setOnboarded(false);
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
      const [subjectsRes, profileRes] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, color")
          .eq("user_id", currentUserId)
          .order("created_at", { ascending: true }),
        supabase
          .from("profiles")
          .select("onboarded")
          .eq("user_id", currentUserId)
          .maybeSingle(),
      ]);

      if (isStale(currentUserId)) return;

      if (subjectsRes.error || profileRes.error) {
        setLoadError(LOAD_ERROR_MESSAGE);
        setLoading(false);
        return;
      }

      setSubjects((subjectsRes.data ?? []) as Subject[]);
      setOnboarded(Boolean(profileRes.data?.onboarded));
      setLoading(false);
    } catch {
      if (isStale(currentUserId)) return;
      setLoadError(LOAD_ERROR_MESSAGE);
      setLoading(false);
    }
  }, [user?.id, isStale]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function retry() {
    void loadData();
  }

  function validateName(
    rawName: string,
    existingList: Subject[],
    excludeId?: string,
  ): { ok: true; name: string } | { ok: false; message: string } {
    const normalized = normalizeSubjectName(rawName);
    if (!normalized || normalized.length > MAX_NAME_LENGTH) {
      return {
        ok: false,
        message: "Subject name must be 1 to 20 characters.",
      };
    }

    const lower = normalized.toLowerCase();
    const isDuplicate = existingList.some(
      (s) => s.id !== excludeId && s.name.trim().toLowerCase() === lower,
    );
    if (isDuplicate) {
      return { ok: false, message: "You already have this subject." };
    }

    return { ok: true, name: normalized };
  }

  async function reloadSubjectsFromDb(
    userId: string,
  ): Promise<Subject[] | null> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("subjects")
      .select("id, name, color")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error || isStale(userId)) return null;
    const loaded = (data ?? []) as Subject[];
    setSubjects(loaded);
    return loaded;
  }

  async function chooseStarterSet(
    setName: StarterSetKey,
  ): Promise<StarterSetResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    const chosen = STARTER_SETS.find((s) => s.key === setName);
    const setTemplates = chosen ? chosen.subjects : [];

    try {
      const { data: existingData, error: fetchError } = await supabase
        .from("subjects")
        .select("id, name, color")
        .eq("user_id", currentUserId)
        .order("created_at", { ascending: true });

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (fetchError) {
        return { ok: false, message: mapDbError(fetchError) };
      }

      const existingRows = (existingData ?? []) as Subject[];
      const existingNames = new Set(
        existingRows.map((s) => normalizeSubjectName(s.name).toLowerCase()),
      );

      const candidates = setTemplates.filter(
        (s) => !existingNames.has(normalizeSubjectName(s.name).toLowerCase()),
      );

      const availableSlots = Math.max(0, MAX_SUBJECTS - existingRows.length);
      const toInsert = candidates.slice(0, availableSlots);
      const skippedLimit = candidates.length > availableSlots;

      let insertedRows: Subject[] = [];

      if (toInsert.length > 0) {
        const { data: insertData, error: insertError } = await supabase
          .from("subjects")
          .insert(
            toInsert.map((s) => ({
              user_id: currentUserId,
              name: normalizeSubjectName(s.name),
              color: s.color,
            })),
          )
          .select("id, name, color");

        if (isStale(currentUserId)) {
          return { ok: false, message: "Session changed." };
        }

        if (insertError) {
          setSubjects(existingRows);
          return { ok: false, message: mapDbError(insertError) };
        }

        insertedRows = (insertData ?? []) as Subject[];
      }

      const finalSubjects = [...existingRows, ...insertedRows];

      const { error: profileError } = await supabase.from("profiles").upsert(
        { user_id: currentUserId, onboarded: true },
        { onConflict: "user_id" },
      );

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (profileError) {
        setSubjects(finalSubjects);
        return { ok: false, message: mapDbError(profileError) };
      }

      setSubjects(finalSubjects);
      setOnboarded(true);
      return {
        ok: true,
        subjects: finalSubjects,
        addedCount: insertedRows.length,
        skippedLimit,
      };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function applyStarterSet(
    setName: StarterSetKey,
    mode: "add" | "replace",
  ): Promise<StarterSetResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    const chosen = STARTER_SETS.find((s) => s.key === setName);
    const setTemplates = chosen ? chosen.subjects : [];

    try {
      if (mode === "replace") {
        const { error: deleteError } = await supabase
          .from("subjects")
          .delete()
          .eq("user_id", currentUserId);

        if (isStale(currentUserId)) {
          return { ok: false, message: "Session changed." };
        }

        if (deleteError) {
          await reloadSubjectsFromDb(currentUserId);
          return { ok: false, message: mapDbError(deleteError) };
        }

        let nextSubjects: Subject[] = [];

        if (setTemplates.length > 0) {
          const { data: insertData, error: insertError } = await supabase
            .from("subjects")
            .insert(
              setTemplates.map((s) => ({
                user_id: currentUserId,
                name: normalizeSubjectName(s.name),
                color: s.color,
              })),
            )
            .select("id, name, color");

          if (isStale(currentUserId)) {
            return { ok: false, message: "Session changed." };
          }

          if (insertError) {
            await reloadSubjectsFromDb(currentUserId);
            return { ok: false, message: mapDbError(insertError) };
          }

          nextSubjects = (insertData ?? []) as Subject[];
        }

        setSubjects(nextSubjects);
        return {
          ok: true,
          subjects: nextSubjects,
          addedCount: nextSubjects.length,
          skippedLimit: false,
        };
      }

      // mode === "add"
      const { data: existingData, error: fetchError } = await supabase
        .from("subjects")
        .select("id, name, color")
        .eq("user_id", currentUserId)
        .order("created_at", { ascending: true });

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (fetchError) {
        return { ok: false, message: mapDbError(fetchError) };
      }

      const existingRows = (existingData ?? []) as Subject[];
      const existingNames = new Set(
        existingRows.map((s) => normalizeSubjectName(s.name).toLowerCase()),
      );

      const candidates = setTemplates.filter(
        (s) => !existingNames.has(normalizeSubjectName(s.name).toLowerCase()),
      );

      const availableSlots = Math.max(0, MAX_SUBJECTS - existingRows.length);
      const toAddRaw = candidates.slice(0, availableSlots);
      const skippedLimit = candidates.length > availableSlots;

      const accumulatedColors = existingRows.map((s) => ({ color: s.color }));
      const rowsToInsert = toAddRaw.map((item) => {
        const color = getNextSubjectColor(accumulatedColors);
        accumulatedColors.push({ color });
        return {
          user_id: currentUserId,
          name: normalizeSubjectName(item.name),
          color,
        };
      });

      let insertedRows: Subject[] = [];
      if (rowsToInsert.length > 0) {
        const { data: insertData, error: insertError } = await supabase
          .from("subjects")
          .insert(rowsToInsert)
          .select("id, name, color");

        if (isStale(currentUserId)) {
          return { ok: false, message: "Session changed." };
        }

        if (insertError) {
          await reloadSubjectsFromDb(currentUserId);
          return { ok: false, message: mapDbError(insertError) };
        }

        insertedRows = (insertData ?? []) as Subject[];
      }

      const updatedSubjects = [...existingRows, ...insertedRows];
      setSubjects(updatedSubjects);
      return {
        ok: true,
        subjects: updatedSubjects,
        addedCount: insertedRows.length,
        skippedLimit,
      };
    } catch {
      await reloadSubjectsFromDb(currentUserId);
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function addSubject(rawName: string): Promise<AddSubjectResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    if (subjects.length >= MAX_SUBJECTS) {
      return {
        ok: false,
        message: `Maximum ${MAX_SUBJECTS} subjects allowed.`,
      };
    }

    const validation = validateName(rawName, subjects);
    if (!validation.ok) {
      return validation;
    }

    const color = getNextSubjectColor(subjects);

    try {
      const { data, error } = await supabase
        .from("subjects")
        .insert({
          user_id: currentUserId,
          name: validation.name,
          color,
        })
        .select("id, name, color")
        .single();

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (error || !data) {
        return { ok: false, message: mapDbError(error) };
      }

      const newSubject = data as Subject;
      setSubjects((prev) => [...prev, newSubject]);
      return { ok: true, subject: newSubject };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function renameSubject(
    id: string,
    rawName: string,
  ): Promise<ActionResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    const validation = validateName(rawName, subjects, id);
    if (!validation.ok) {
      return validation;
    }

    try {
      const { data, error } = await supabase
        .from("subjects")
        .update({ name: validation.name })
        .eq("id", id)
        .eq("user_id", currentUserId)
        .select("id, name, color")
        .single();

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (error || !data) {
        return { ok: false, message: mapDbError(error) };
      }

      const updated = data as Subject;
      setSubjects((prev) =>
        prev.map((subject) => (subject.id === id ? updated : subject)),
      );
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function changeSubjectColor(
    id: string,
    color: string,
  ): Promise<ActionResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    try {
      const { data, error } = await supabase
        .from("subjects")
        .update({ color })
        .eq("id", id)
        .eq("user_id", currentUserId)
        .select("id, name, color")
        .single();

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (error || !data) {
        return { ok: false, message: mapDbError(error) };
      }

      const updated = data as Subject;
      setSubjects((prev) =>
        prev.map((subject) => (subject.id === id ? updated : subject)),
      );
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  async function deleteSubject(id: string): Promise<ActionResult> {
    const currentUserId = user?.id;
    const supabase = getSupabaseBrowserClient();
    if (!currentUserId || !supabase) {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }

    try {
      const { error } = await supabase
        .from("subjects")
        .delete()
        .eq("id", id)
        .eq("user_id", currentUserId);

      if (isStale(currentUserId)) {
        return { ok: false, message: "Session changed." };
      }

      if (error) {
        return { ok: false, message: mapDbError(error) };
      }

      setSubjects((prev) => prev.filter((subject) => subject.id !== id));
      return { ok: true };
    } catch {
      return {
        ok: false,
        message: "Could not save. Please check your internet and try again.",
      };
    }
  }

  return (
    <SubjectsContext.Provider
      value={{
        subjects,
        onboarded,
        loading,
        loadError,
        retry,
        chooseStarterSet,
        applyStarterSet,
        addSubject,
        renameSubject,
        changeSubjectColor,
        deleteSubject,
      }}
    >
      {children}
    </SubjectsContext.Provider>
  );
}

export function useSubjects(): SubjectsContextValue {
  const context = useContext(SubjectsContext);
  if (!context) {
    throw new Error("useSubjects must be used within a SubjectsProvider");
  }
  return context;
}
