"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { PHOTO_BUCKET, removePhotos } from "@/lib/photos";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface SignUpResult {
  errorMessage: string | null;
  needsEmailConfirmation: boolean;
}

interface SignInResult {
  errorMessage: string | null;
}

type DeleteAccountResult = { ok: true } | { ok: false; message: string };

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  hasSupabaseConfig: boolean;
  accountNotice: string | null;
  clearAccountNotice: () => void;
  signUp: (email: string, password: string) => Promise<SignUpResult>;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<DeleteAccountResult>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapSupabaseAuthError(error: {
  message?: string;
  status?: number;
  code?: string;
}): string {
  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();

  if (
    error.status === 429 ||
    code.includes("rate_limit") ||
    message.includes("too many") ||
    message.includes("rate limit")
  ) {
    return "Too many tries. Please wait a minute and try again.";
  }

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials") ||
    message.includes("invalid credentials")
  ) {
    return "Email or password is not correct.";
  }

  if (
    code === "user_already_exists" ||
    message.includes("already registered") ||
    message.includes("already exists")
  ) {
    return "An account with this email already exists. Try logging in.";
  }

  if (
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("load failed") ||
    message.includes("fetch")
  ) {
    return "Could not connect. Please check your internet and try again.";
  }

  return "Something went wrong. Please try again.";
}

function isUnauthenticatedError(error: {
  message?: string;
  code?: string;
  status?: number;
}): boolean {
  const message = (error.message ?? "").toLowerCase();
  const code = (error.code ?? "").toLowerCase();
  return (
    error.status === 401 ||
    code === "pgrst301" ||
    message.includes("not logged in") ||
    message.includes("not authenticated") ||
    message.includes("jwt") ||
    message.includes("session") ||
    message.includes("unauthenticated")
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSupabaseConfig, setHasSupabaseConfig] = useState(true);
  const [accountNotice, setAccountNotice] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    if (!supabase) {
      setHasSupabaseConfig(false);
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setUser(data.session?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  function clearAccountNotice() {
    setAccountNotice(null);
  }

  async function signUp(
    email: string,
    password: string,
  ): Promise<SignUpResult> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return {
        errorMessage:
          "Supabase keys are missing. Please check your .env.local file.",
        needsEmailConfirmation: false,
      };
    }

    setAccountNotice(null);

    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        return {
          errorMessage: mapSupabaseAuthError(error),
          needsEmailConfirmation: false,
        };
      }

      if (data.session) {
        setUser(data.session.user);
        return { errorMessage: null, needsEmailConfirmation: false };
      }

      return { errorMessage: null, needsEmailConfirmation: true };
    } catch {
      return {
        errorMessage:
          "Could not connect. Please check your internet and try again.",
        needsEmailConfirmation: false,
      };
    }
  }

  async function signIn(
    email: string,
    password: string,
  ): Promise<SignInResult> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return {
        errorMessage:
          "Supabase keys are missing. Please check your .env.local file.",
      };
    }

    setAccountNotice(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        return { errorMessage: mapSupabaseAuthError(error) };
      }

      if (data.session) {
        setUser(data.session.user);
      }
      return { errorMessage: null };
    } catch {
      return {
        errorMessage:
          "Could not connect. Please check your internet and try again.",
      };
    }
  }

  async function signOut(): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setUser(null);
      return;
    }

    try {
      await supabase.auth.signOut();
    } finally {
      setUser(null);
    }
  }

  async function deleteAccount(): Promise<DeleteAccountResult> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) {
      return {
        ok: false,
        message:
          "Your session has ended. Please log in again and try once more.",
      };
    }

    try {
      const photoPaths: string[] = [];
      let offset = 0;

      while (true) {
        const { data: files, error: listError } = await supabase.storage
          .from(PHOTO_BUCKET)
          .list(user.id, { limit: 100, offset });

        if (listError) {
          return {
            ok: false,
            message:
              "Could not delete your photos. Please check your internet and try again.",
          };
        }

        const batch = files ?? [];
        for (const item of batch) {
          if (item.name && item.name !== ".emptyFolderPlaceholder") {
            photoPaths.push(`${user.id}/${item.name}`);
          }
        }

        if (batch.length < 100) {
          break;
        }
        offset += 100;
      }

      if (photoPaths.length > 0) {
        const removed = await removePhotos(photoPaths);
        if (!removed) {
          return {
            ok: false,
            message:
              "Could not delete your photos. Please check your internet and try again.",
          };
        }
      }

      const { error } = await supabase.rpc("delete_my_account");
      if (error) {
        if (isUnauthenticatedError(error)) {
          return {
            ok: false,
            message:
              "Your session has ended. Please log in again and try once more.",
          };
        }
        return {
          ok: false,
          message:
            "Could not delete your account. Please check your internet and try again.",
        };
      }

      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {
        // The account no longer exists on the server; ignore local signOut errors.
      }

      setAccountNotice("Your account has been deleted.");
      setUser(null);
      return { ok: true };
    } catch {
      return {
        ok: false,
        message:
          "Could not delete your account. Please check your internet and try again.",
      };
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        hasSupabaseConfig,
        accountNotice,
        clearAccountNotice,
        signUp,
        signIn,
        signOut,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
