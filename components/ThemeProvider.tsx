"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeName =
  | "purple-dark"
  | "midnight"
  | "crimson"
  | "synthwave"
  | "terminal";

type ThemeContextValue = {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "theme";
const LEGACY_STORAGE_KEY = "letswatch-theme";
const DEFAULT_THEME: ThemeName = "purple-dark";

const VALID_THEMES = new Set<ThemeName>([
  "purple-dark",
  "midnight",
  "crimson",
  "synthwave",
  "terminal",
]);

function normalizeTheme(raw: string | null): ThemeName {
  if (!raw) return DEFAULT_THEME;
  if (raw === "purple") return "purple-dark";
  if (VALID_THEMES.has(raw as ThemeName)) {
    return raw as ThemeName;
  }
  return DEFAULT_THEME;
}

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeTheme(callback: () => void) {
  listeners.add(callback);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getThemeSnapshot(): ThemeName {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return normalizeTheme(saved);
    }
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    return normalizeTheme(legacy);
  } catch {
    return DEFAULT_THEME;
  }
}

function getServerThemeSnapshot(): ThemeName {
  return DEFAULT_THEME;
}

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = (nextTheme: ThemeName) => {
    const normalized = normalizeTheme(nextTheme);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.dataset.theme = normalized;
    notifyListeners();
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
