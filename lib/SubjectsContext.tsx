"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  STARTER_SETS,
  getNextSubjectColor,
  type StarterSetKey,
} from "@/data/starterSets";
import type { Subject } from "@/lib/types";

const MAX_SUBJECTS = 30;
const MAX_NAME_LENGTH = 20;

type AddSubjectResult =
  | { ok: true; subject: Subject }
  | { ok: false; error: string };

type RenameSubjectResult = { ok: true } | { ok: false; error: string };

interface ApplyStarterSetResult {
  addedCount: number;
  skippedLimit: boolean;
}

interface SubjectsContextValue {
  subjects: Subject[];
  onboarded: boolean;
  chooseStarterSet: (setName: StarterSetKey) => void;
  applyStarterSet: (
    setName: StarterSetKey,
    mode: "add" | "replace",
  ) => ApplyStarterSetResult;
  addSubject: (name: string) => AddSubjectResult;
  renameSubject: (id: string, name: string) => RenameSubjectResult;
  changeSubjectColor: (id: string, color: string) => void;
  deleteSubject: (id: string) => void;
}

const SubjectsContext = createContext<SubjectsContextValue | undefined>(
  undefined,
);

function normalizeSubjectName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function SubjectsProvider({ children }: { children: ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [onboarded, setOnboarded] = useState(false);

  function validateName(
    rawName: string,
    excludeId?: string,
  ): { ok: true; name: string } | { ok: false; error: string } {
    const normalized = normalizeSubjectName(rawName);
    if (!normalized) {
      return { ok: false, error: "Please enter a subject name" };
    }
    if (normalized.length > MAX_NAME_LENGTH) {
      return {
        ok: false,
        error: `Maximum ${MAX_NAME_LENGTH} characters`,
      };
    }

    const lower = normalized.toLowerCase();
    const isDuplicate = subjects.some(
      (s) => s.id !== excludeId && s.name.trim().toLowerCase() === lower,
    );
    if (isDuplicate) {
      return { ok: false, error: "You already have this subject" };
    }

    return { ok: true, name: normalized };
  }

  function chooseStarterSet(setName: StarterSetKey) {
    const chosen = STARTER_SETS.find((s) => s.key === setName);
    const initialSubjects = chosen
      ? chosen.subjects.map((subject) => ({ ...subject }))
      : [];

    // BACKEND LATER
    setSubjects(initialSubjects);
    setOnboarded(true);
  }

  function applyStarterSet(
    setName: StarterSetKey,
    mode: "add" | "replace",
  ): ApplyStarterSetResult {
    const chosen = STARTER_SETS.find((s) => s.key === setName);
    const setSubjectsList = chosen ? chosen.subjects : [];

    if (mode === "replace") {
      const nextSubjects = setSubjectsList.map((subject) => ({ ...subject }));
      // BACKEND LATER
      setSubjects(nextSubjects);
      return { addedCount: nextSubjects.length, skippedLimit: false };
    }

    const existingNames = new Set(
      subjects.map((s) => normalizeSubjectName(s.name).toLowerCase()),
    );
    const candidates = setSubjectsList.filter(
      (s) => !existingNames.has(normalizeSubjectName(s.name).toLowerCase()),
    );

    const availableSlots = Math.max(0, MAX_SUBJECTS - subjects.length);
    const toAddRaw = candidates.slice(0, availableSlots);
    const skippedLimit = candidates.length > availableSlots;

    const accumulated = [...subjects];
    const toAdd: Subject[] = [];
    const stamp = Date.now();

    for (let i = 0; i < toAddRaw.length; i++) {
      const item = toAddRaw[i];
      const newSubject: Subject = {
        id: `sub-${stamp}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        name: normalizeSubjectName(item.name),
        color: getNextSubjectColor(accumulated),
      };
      accumulated.push(newSubject);
      toAdd.push(newSubject);
    }

    // BACKEND LATER
    setSubjects(accumulated);
    return { addedCount: toAdd.length, skippedLimit };
  }

  function addSubject(rawName: string): AddSubjectResult {
    if (subjects.length >= MAX_SUBJECTS) {
      return { ok: false, error: `Maximum ${MAX_SUBJECTS} subjects allowed` };
    }

    const validation = validateName(rawName);
    if (!validation.ok) {
      return validation;
    }

    const newSubject: Subject = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: validation.name,
      color: getNextSubjectColor(subjects),
    };

    // BACKEND LATER
    setSubjects((prev) => [...prev, newSubject]);
    return { ok: true, subject: newSubject };
  }

  function renameSubject(id: string, rawName: string): RenameSubjectResult {
    const validation = validateName(rawName, id);
    if (!validation.ok) {
      return validation;
    }

    // BACKEND LATER
    setSubjects((prev) =>
      prev.map((subject) =>
        subject.id === id ? { ...subject, name: validation.name } : subject,
      ),
    );
    return { ok: true };
  }

  function changeSubjectColor(id: string, color: string) {
    // BACKEND LATER
    setSubjects((prev) =>
      prev.map((subject) =>
        subject.id === id ? { ...subject, color } : subject,
      ),
    );
  }

  function deleteSubject(id: string) {
    // BACKEND LATER
    setSubjects((prev) => prev.filter((subject) => subject.id !== id));
  }

  return (
    <SubjectsContext.Provider
      value={{
        subjects,
        onboarded,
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
