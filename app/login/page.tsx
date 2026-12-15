"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthScreen from "@/components/AuthScreen";
import { useAuth } from "@/lib/AuthContext";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuth();

  const modeParam = searchParams.get("mode");
  const initialMode = modeParam === "signup" ? "signup" : "login";

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [loading, user, router]);

  if (!loading && user) {
    return null;
  }

  return <AuthScreen initialMode={initialMode} />;
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthScreen initialMode="login" />}>
      <LoginContent />
    </Suspense>
  );
}
