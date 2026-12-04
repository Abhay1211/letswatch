"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type ThemeName =
  | "midnight"
  | "purple"
  | "crimson"
  | "synthwave"
  | "terminal";

type ThemeContextValue = {
  theme: ThemeName;
  setTheme: (theme: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "letswatch-theme";
const DEFAULT_THEME: ThemeName = "midnight";
const VALID_THEMES = new Set<ThemeName>([
  "midnight",
  "purple",
  "crimson",
  "synthwave",
  "terminal",
]);

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeTheme(callback: () => void) {
  listeners.add(callback);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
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
  const saved = localStorage.getItem(STORAGE_KEY) as ThemeName | null;
  if (saved && VALID_THEMES.has(saved)) {
    return saved;
  }
  return DEFAULT_THEME;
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
    if (!VALID_THEMES.has(nextTheme)) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, nextTheme);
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
    throw new Error(
      "useTheme must be used inside ThemeProvider"
    );
  }

  return context;
}
