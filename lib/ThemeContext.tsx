"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "mt-theme";
const LIGHT_BAR_COLOR = "#F8F7FF";
const DARK_BAR_COLOR = "#0F1020";

interface ThemeContextValue {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (next: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function syncDocumentTheme(
  preference: ThemePreference,
  resolved: ResolvedTheme,
) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;

  const existingMeta = document.querySelector(
    'meta[name="theme-color"][data-mt-theme-color="true"]',
  );

  if (preference === "system") {
    existingMeta?.remove();
    return;
  }

  const color = resolved === "dark" ? DARK_BAR_COLOR : LIGHT_BAR_COLOR;
  if (existingMeta) {
    existingMeta.setAttribute("content", color);
  } else {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    meta.setAttribute("data-mt-theme-color", "true");
    document.head.appendChild(meta);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let stored: ThemePreference = "system";
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (isThemePreference(raw)) {
        stored = raw;
      }
    } catch {
      // Ignore storage failures
    }

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    setPreferenceState(stored);
    setSystemDark(mql.matches);
    setInitialized(true);

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemDark(event.matches);
    };

    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  const resolved: ResolvedTheme =
    preference === "dark" || (preference === "system" && systemDark)
      ? "dark"
      : "light";

  useEffect(() => {
    if (!initialized) return;
    syncDocumentTheme(preference, resolved);
  }, [initialized, preference, resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
    setPreferenceState(next);
  }, []);

  return (
    <ThemeContext.Provider value={{ preference, resolved, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
