"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { BookOpen } from "lucide-react";
import AuthScreen from "@/components/AuthScreen";
import OnboardingGate from "@/components/OnboardingGate";
import { useAuth } from "@/lib/AuthContext";
import { MistakesProvider } from "@/lib/MistakesContext";
import { SubjectsProvider } from "@/lib/SubjectsContext";

export default function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, loading, accountNotice } = useAuth();

  if (pathname === "/reset-password" || pathname === "/login") {
    return <>{children}</>;
  }

  if (pathname === "/") {
    if (!loading && user) {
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

    if (!loading && !user && accountNotice) {
      return <AuthScreen />;
    }

    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-app">
        <div className="flex animate-pulse flex-col items-center gap-3">
          <BookOpen
            className="h-10 w-10 text-brand-text"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-muted">Loading...</span>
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
