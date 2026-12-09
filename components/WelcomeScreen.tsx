"use client";

import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import StarterSetCards from "@/components/StarterSetCards";
import type { StarterSetKey } from "@/data/starterSets";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";

export default function WelcomeScreen() {
  const router = useRouter();
  const { chooseStarterSet } = useSubjects();
  const { loadSampleMistakes } = useMistakes();

  function handleSelectSet(key: StarterSetKey) {
    chooseStarterSet(key);
    if (key === "school") {
      loadSampleMistakes();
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

        <StarterSetCards onSelect={handleSelectSet} columns="welcome" />
      </main>
    </div>
  );
}
