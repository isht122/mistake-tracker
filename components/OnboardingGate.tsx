"use client";

import type { ReactNode } from "react";
import WelcomeScreen from "@/components/WelcomeScreen";
import { useSubjects } from "@/lib/SubjectsContext";

export default function OnboardingGate({ children }: { children: ReactNode }) {
  const { onboarded } = useSubjects();

  if (!onboarded) {
    return <WelcomeScreen />;
  }

  return <>{children}</>;
}
