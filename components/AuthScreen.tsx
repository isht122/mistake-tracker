"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import AuthSplitShell from "@/components/AuthSplitShell";
import { useAuth } from "@/lib/AuthContext";

type AuthMode = "login" | "signup" | "reset";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen({
  initialMode = "login",
}: {
  initialMode?: "login" | "signup";
}) {
  const {
    hasSupabaseConfig,
    accountNotice,
    clearAccountNotice,
    signIn,
    signUp,
    sendPasswordReset,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setSuccessMessage(null);
    setResetSent(false);
  }, [initialMode]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [resetSent, setResetSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
    setSuccessMessage(null);
    if (nextMode !== "reset") {
      setResetSent(false);
    }
    if (accountNotice) clearAccountNotice();
  }

  async function handleResetSubmit(event?: React.FormEvent) {
    if (event) event.preventDefault();
    if (submitting) return;

    setError(null);

    if (!hasSupabaseConfig) {
      setError("Supabase keys are missing. Please check your .env.local file.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await sendPasswordReset(trimmedEmail);
      if (!result.ok) {
        setError(result.message);
        return;
      }

      setResetSent(true);
      setResendCooldown(60);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    if (mode === "reset") {
      await handleResetSubmit();
      return;
    }

    setError(null);
    setSuccessMessage(null);

    if (!hasSupabaseConfig) {
      setError("Supabase keys are missing. Please check your .env.local file.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "signup" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (mode === "login" && !password) {
      setError("Email or password is not correct.");
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "login") {
        const result = await signIn(trimmedEmail, password);
        if (result.errorMessage) {
          setError(result.errorMessage);
        }
      } else {
        const result = await signUp(trimmedEmail, password);
        if (result.errorMessage) {
          setError(result.errorMessage);
        } else if (result.needsEmailConfirmation) {
          setMode("login");
          setPassword("");
          setSuccessMessage(
            "Account created. Please check your email to confirm it, then log in.",
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthSplitShell>
      <AnimatePresence>
        {accountNotice && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="mb-4 rounded-[12px] border border-success-line bg-success-tint px-3.5 py-2.5 text-sm font-medium text-success-text"
          >
            {accountNotice}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Segmented Control (hidden in Reset password mode) */}
      {mode !== "reset" && (
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mb-6 grid grid-cols-2 rounded-[12px] border border-line bg-surface-2 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => switchMode("login")}
            className={`min-h-[44px] cursor-pointer rounded-[10px] text-sm transition-colors ${
              mode === "login"
                ? "bg-brand-tint font-semibold text-brand-text"
                : "font-medium text-muted hover:text-ink"
            }`}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => switchMode("signup")}
            className={`min-h-[44px] cursor-pointer rounded-[10px] text-sm transition-colors ${
              mode === "signup"
                ? "bg-brand-tint font-semibold text-brand-text"
                : "font-medium text-muted hover:text-ink"
            }`}
          >
            Create account
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {mode === "reset" ? (
            <>
              <h2 className="text-xl font-bold text-ink">
                Forgot your password?
              </h2>
              <p className="mt-1 text-sm text-muted">
                Enter your email and we will send you a link to choose a new
                one.
              </p>

              {!hasSupabaseConfig && (
                <p className="mt-4 rounded-[12px] border border-danger-line bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger-text">
                  Supabase keys are missing. Please check your .env.local file.
                </p>
              )}

              {resetSent ? (
                <div className="mt-5 space-y-4">
                  <p
                    role="status"
                    className="rounded-[12px] border border-success-line bg-success-tint px-3.5 py-3 text-sm font-medium text-success-text"
                  >
                    If an account exists for this email, a reset link is on its
                    way. Please check your inbox and your spam folder.
                  </p>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        role="alert"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="text-sm font-medium text-danger-text"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    disabled={submitting || resendCooldown > 0}
                    onClick={() => void handleResetSubmit()}
                    className="flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line bg-surface text-sm font-semibold text-ink transition-colors hover:border-brand-text/40 hover:bg-app disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : resendCooldown > 0 ? (
                      `Resend in ${resendCooldown}s`
                    ) : (
                      "Resend link"
                    )}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-brand-text hover:text-brand-hover"
                    >
                      Back to log in
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => void handleSubmit(e)}
                  noValidate
                  className="mt-5 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="mb-1.5 block text-sm font-medium text-ink"
                    >
                      Email
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="you@example.com"
                      className="h-[48px] w-full rounded-[12px] border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted focus:border-brand-text focus:ring-2 focus:ring-ring focus:outline-none"
                    />
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        role="alert"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.15 }}
                        className="text-sm font-medium text-danger-text"
                      >
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-brand text-base font-semibold text-white shadow-card transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? (
                      <Loader2
                        className="h-5 w-5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      "Send reset link"
                    )}
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-brand-text hover:text-brand-hover"
                    >
                      Back to log in
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <>
              <div>
                <h2 className="text-xl font-bold text-ink">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {mode === "login"
                    ? "Log in to see your mistakes and review plan."
                    : "Sign up with your email and a password."}
                </p>
              </div>

              {!hasSupabaseConfig && (
                <p className="mt-4 rounded-[12px] border border-danger-line bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger-text">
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
                    htmlFor="auth-email"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                      if (accountNotice) clearAccountNotice();
                    }}
                    placeholder="you@example.com"
                    className="h-[48px] w-full rounded-[12px] border border-line bg-surface px-3.5 text-base text-ink placeholder:text-muted focus:border-brand-text focus:ring-2 focus:ring-ring focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                        if (accountNotice) clearAccountNotice();
                      }}
                      placeholder="••••••••"
                      className="h-[48px] w-full rounded-[12px] border border-line bg-surface pr-12 pl-3.5 text-base text-ink placeholder:text-muted focus:border-brand-text focus:ring-2 focus:ring-ring focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute top-0 right-0 flex h-[48px] w-[48px] cursor-pointer items-center justify-center text-muted hover:text-ink"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-5 w-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {mode === "signup" ? (
                    <p className="mt-1.5 text-xs text-muted">
                      At least 8 characters.
                    </p>
                  ) : (
                    <div className="mt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => switchMode("reset")}
                        className="inline-flex min-h-[44px] cursor-pointer items-center px-1 text-sm font-medium text-brand-text hover:text-brand-hover"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p
                      role="alert"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="text-sm font-medium text-danger-text"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {successMessage && (
                    <motion.p
                      role="status"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="rounded-[12px] border border-success-line bg-success-tint px-3.5 py-2.5 text-sm font-medium text-success-text"
                    >
                      {successMessage}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex h-[56px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-brand text-base font-semibold text-white shadow-card transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <Loader2
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : mode === "login" ? (
                    "Log in"
                  ) : (
                    "Create account"
                  )}
                </button>

                <p className="text-center text-xs leading-relaxed text-muted">
                  We only keep your email and password so your mistakes can be
                  saved for you.
                </p>
              </form>

              <div className="mt-5 border-t border-line pt-4 text-center text-sm text-muted">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="cursor-pointer font-semibold text-brand-text hover:text-brand-hover"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="cursor-pointer font-semibold text-brand-text hover:text-brand-hover"
                    >
                      Log in
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </AuthSplitShell>
  );
}
