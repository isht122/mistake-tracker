"use client";

import HomePage from "@/components/HomePage";
import LandingPage from "@/components/LandingPage";
import { useAuth } from "@/lib/AuthContext";

export default function RootRouteView() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return <LandingPage />;
  }

  return <HomePage />;
}
