"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import AuthSplitShell from "@/components/AuthSplitShell";
import { useAuth } from "@/lib/AuthContext";

type ResetStage = "checking" | "invalid" | "expired" | "timeout" | "form";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    hasSupabaseConfig,
    verifyRecovery,
    updatePassword,
    signOut,
    setAccountNotice,
  } = useAuth();

  const [stage, setStage] = useState<ResetStage>("checking");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const initialParamsRef = useRef<{
    tokenHash: string | null;
    type: string | null;
  } | null>(null);
  if (initialParamsRef.current === null) {
    initialParamsRef.current = {
      tokenHash: searchParams.get("token_hash"),
      type: searchParams.get("type"),
    };
  }

  const verifiedOnceRef = useRef(false);
  const settledRef = useRef(false);

  useEffect(() => {
    if (verifiedOnceRef.current) return;
    verifiedOnceRef.current = true;

    const { tokenHash, type } = initialParamsRef.current ?? {
      tokenHash: null,
      type: null,
    };

    if (!tokenHash || type !== "recovery") {
      settledRef.current = true;
      window.history.replaceState(null, "", "/reset-password");
      setStage("invalid");
      return;
    }

    void verifyRecovery(tokenHash).then((result) => {
      if (settledRef.current) return;
      settledRef.current = true;
      window.history.replaceState(null, "", "/reset-password");
      setStage(result.ok ? "form" : "expired");
    });
  }, [verifyRecovery]);

  useEffect(() => {
    if (stage !== "checking") return;

    const timer = setTimeout(() => {
      if (settledRef.current) return;
      settledRef.current = true;
      window.history.replaceState(null, "", "/reset-password");
      setStage("timeout");
    }, 10_000);

    return () => clearTimeout(timer);
  }, [stage]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    setError(null);

    if (!hasSupabaseConfig) {
      setError("Supabase keys are missing. Please check your .env.local file.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The two passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await updatePassword(newPassword);
      if (!result.ok) {
        setError(result.message);
        return;
      }

      await signOut();
      setAccountNotice(
        "Your password has been changed. Please log in with your new password.",
      );
      router.push("/");
    } finally {
      setSubmitting(false);
    }
  }

  if (stage === "checking") {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <Loader2
          className="h-7 w-7 animate-spin text-[#4338CA]"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-[#6B7280]">
          Checking your link...
        </p>
      </div>
    );
  }

  if (stage === "invalid" || stage === "expired" || stage === "timeout") {
    return (
      <div className="space-y-4 py-4 text-center">
        <h2 className="text-xl font-bold text-[#1E1B4B]">
          {stage === "invalid"
            ? "This reset link is not valid."
            : stage === "timeout"
              ? "This is taking too long. Please request a new link."
              : "This link has expired or was already used."}
        </h2>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="flex h-[56px] w-full cursor-pointer items-center justify-center rounded-[12px] bg-[#4338CA] text-base font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors hover:bg-[#3730A3]"
        >
          Request a new link
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-[#1E1B4B]">
        Choose a new password
      </h2>

      {!hasSupabaseConfig && (
        <p className="mt-4 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm font-medium text-[#DC2626]">
          Supabase keys are missing. Please check your .env.local file.
        </p>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        noValidate
        className="mt-5 space-y-4"
      >
        <div>
          <label
            htmlFor="new-password"
            className="mb-1.5 block text-sm font-medium text-[#1E1B4B]"
          >
            New password
          </label>
          <div className="relative">
            <input
              id="new-password"
              type={showNewPassword ? "text" : "password"}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="••••••••"
              className="h-[48px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] pr-12 pl-3.5 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword((prev) => !prev)}
              aria-label={showNewPassword ? "Hide password" : "Show password"}
              className="absolute top-0 right-0 flex h-[48px] w-[48px] cursor-pointer items-center justify-center text-[#6B7280] hover:text-[#1E1B4B]"
            >
              {showNewPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirm-new-password"
            className="mb-1.5 block text-sm font-medium text-[#1E1B4B]"
          >
            Confirm new password
          </label>
          <div className="relative">
            <input
              id="confirm-new-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="••••••••"
              className="h-[48px] w-full rounded-[12px] border border-[#E5E7EB] bg-[#FFFFFF] pr-12 pl-3.5 text-base text-[#1E1B4B] placeholder:text-[#6B7280] focus:border-[#4338CA] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute top-0 right-0 flex h-[48px] w-[48px] cursor-pointer items-center justify-center text-[#6B7280] hover:text-[#1E1B4B]"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-[#6B7280]">At least 8 characters.</p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="text-sm font-medium text-[#DC2626]"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#4338CA] text-base font-semibold text-[#FFFFFF] shadow-[0_2px_12px_rgba(67,56,202,0.2)] transition-colors hover:bg-[#3730A3] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            "Save new password"
          )}
        </button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthSplitShell>
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Loader2
              className="h-7 w-7 animate-spin text-[#4338CA]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-[#6B7280]">
              Checking your link...
            </p>
          </div>
        }
      >
        <ResetPasswordContent />
      </Suspense>
    </AuthSplitShell>
  );
}
