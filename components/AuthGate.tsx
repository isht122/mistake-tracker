"use client";

import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import AuthScreen from "@/components/AuthScreen";
import OnboardingGate from "@/components/OnboardingGate";
import { useAuth } from "@/lib/AuthContext";
import { MistakesProvider } from "@/lib/MistakesContext";
import { SubjectsProvider } from "@/lib/SubjectsContext";

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-[#F8F7FF]">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <BookOpen
            className="h-10 w-10 text-[#4338CA]"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-[#6B7280]">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div key={user.id} className="min-h-dvh w-full">
      <SubjectsProvider>
        <MistakesProvider>
          <OnboardingGate>{children}</OnboardingGate>
        </MistakesProvider>
      </SubjectsProvider>
    </div>
  );
}
