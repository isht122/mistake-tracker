"use client";

import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import WelcomeScreen from "@/components/WelcomeScreen";
import { useAuth } from "@/lib/AuthContext";
import { useMistakes } from "@/lib/MistakesContext";
import { useSubjects } from "@/lib/SubjectsContext";

export default function OnboardingGate({ children }: { children: ReactNode }) {
  const { signOut } = useAuth();
  const {
    onboarded,
    loading: subjectsLoading,
    loadError: subjectsError,
    retry: retrySubjects,
  } = useSubjects();
  const {
    loading: mistakesLoading,
    loadError: mistakesError,
    retry: retryMistakes,
  } = useMistakes();

  if (subjectsLoading || mistakesLoading) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-[#F8F7FF]">
        <div className="flex animate-pulse flex-col items-center gap-3">
          <BookOpen
            className="h-10 w-10 text-[#4338CA]"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-[#6B7280]">Loading...</span>
        </div>
      </div>
    );
  }

  const errorMessage = subjectsError || mistakesError;
  if (errorMessage) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-[#F8F7FF] p-4">
        <div className="w-full max-w-[440px] rounded-[16px] border border-[#E5E7EB] bg-[#FFFFFF] p-6 text-center shadow-[0_2px_12px_rgba(30,27,75,0.05)]">
          <BookOpen
            className="mx-auto h-9 w-9 text-[#4338CA]"
            aria-hidden="true"
          />
          <p className="mt-4 text-sm font-medium text-[#1E1B4B]">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              retrySubjects();
              retryMistakes();
            }}
            className="mt-5 flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#4338CA] px-4 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#3730A3]"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center justify-center px-3 text-sm font-medium text-[#6B7280] hover:text-[#1E1B4B]"
          >
            Log out
          </button>
        </div>
      </div>
    );
  }

  if (!onboarded) {
    return <WelcomeScreen />;
  }

  return <>{children}</>;
}
