"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, BookOpen } from "lucide-react";
import StarterSetCards from "@/components/StarterSetCards";
import type { StarterSetKey } from "@/data/starterSets";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";

export default function WelcomeScreen() {
  const router = useRouter();
  const { chooseStarterSet } = useSubjects();
  const { loadSampleMistakes } = useMistakes();

  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current) {
        clearTimeout(errorTimerRef.current);
      }
    };
  }, []);

  async function handleSelectSet(key: StarterSetKey) {
    if (saving) return;

    setSaving(true);
    setErrorMessage(null);

    const result = await chooseStarterSet(key);
    if (!result.ok) {
      setSaving(false);
      setErrorMessage(result.message);
      if (errorTimerRef.current) {
        clearTimeout(errorTimerRef.current);
      }
      errorTimerRef.current = setTimeout(() => {
        setErrorMessage(null);
      }, 4000);
      return;
    }

    if (key === "school") {
      loadSampleMistakes(result.subjects);
    }

    router.push("/");
  }

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#F8F7FF] p-4 sm:p-6 lg:p-8">
      <header className="flex items-center gap-2.5 pt-2">
        <BookOpen
          className="h-6 w-6 shrink-0 text-[#4338CA]"
          aria-hidden="true"
        />
        <span className="text-xl font-bold tracking-tight text-[#1E1B4B]">
          Mistake Tracker
        </span>
      </header>

      <main className="flex flex-1 flex-col justify-center py-8 sm:py-12">
        <div className="mb-8 w-full">
          <h1 className="text-2xl font-bold tracking-tight text-[#1E1B4B] sm:text-3xl">
            Welcome! What are you preparing for?
          </h1>
          <p className="mt-2 text-sm text-[#6B7280] sm:text-base">
            Pick a starting set of subjects. You can add, rename or delete
            subjects any time.
          </p>
        </div>

        <StarterSetCards
          onSelect={(key) => void handleSelectSet(key)}
          columns="welcome"
          disabled={saving}
        />
      </main>

      <AnimatePresence>
        {errorMessage && (
          <motion.div
            role="alert"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed bottom-6 left-1/2 z-40 flex max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-2 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-sm font-medium text-[#DC2626] shadow-[0_4px_16px_rgba(220,38,38,0.12)]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
