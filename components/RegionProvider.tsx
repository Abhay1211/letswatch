"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Region } from "@/types/directory";

export type { Region };

export const REGIONS: Region[] = [
  {
    id: "us",
    name: "United States",
    flag: "🇺🇸",
  },
  {
    id: "in",
    name: "India",
    flag: "🇮🇳",
  },
  {
    id: "ru",
    name: "Russia",
    flag: "🇷🇺",
  },
  {
    id: "de",
    name: "Germany",
    flag: "🇩🇪",
  },
  {
    id: "fr",
    name: "France",
    flag: "🇫🇷",
  },
  {
    id: "br",
    name: "Brazil",
    flag: "🇧🇷",
  },
  {
    id: "jp",
    name: "Japan",
    flag: "🇯🇵",
  },
  {
    id: "kr",
    name: "South Korea",
    flag: "🇰🇷",
  },
  {
    id: "es",
    name: "Spain",
    flag: "🇪🇸",
  },
  {
    id: "it",
    name: "Italy",
    flag: "🇮🇹",
  },
  {
    id: "pl",
    name: "Poland",
    flag: "🇵🇱",
  },
  {
    id: "nl",
    name: "Netherlands",
    flag: "🇳🇱",
  },
  {
    id: "pt",
    name: "Portugal",
    flag: "🇵🇹",
  },
  {
    id: "fi",
    name: "Finland",
    flag: "🇫🇮",
  },
  {
    id: "eg",
    name: "Egypt",
    flag: "🇪🇬",
  },
  {
    id: "ku",
    name: "Kurdistan",
    flag: "☀️",
  },
];

type RegionContextValue = {
  region: Region;
  setRegion: (regionId: string) => void;
  isHydrated: boolean;
};

const RegionContext = createContext<RegionContextValue | null>(null);

const STORAGE_KEY = "letswatch-region";
const DEFAULT_REGION = REGIONS[0];

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeRegion(callback: () => void) {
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

function getRegionIdSnapshot(): string {
  const savedId = localStorage.getItem(STORAGE_KEY);
  if (!savedId) {
    return DEFAULT_REGION.id;
  }

  const normalizedId = savedId === "kurdistan" ? "ku" : savedId;
  const matched = REGIONS.find((item) => item.id === normalizedId);
  return matched ? matched.id : DEFAULT_REGION.id;
}

function getServerRegionIdSnapshot(): string {
  return DEFAULT_REGION.id;
}

function subscribeHydrated() {
  return () => {};
}

export function RegionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const regionId = useSyncExternalStore(
    subscribeRegion,
    getRegionIdSnapshot,
    getServerRegionIdSnapshot
  );

  const isHydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  const region =
    REGIONS.find((item) => item.id === regionId) ?? DEFAULT_REGION;

  const setRegion = (nextRegionId: string) => {
    const normalizedId =
      nextRegionId === "kurdistan" ? "ku" : nextRegionId;
    const nextRegion = REGIONS.find(
      (item) => item.id === normalizedId
    );

    if (!nextRegion) {
      return;
    }

    localStorage.setItem(STORAGE_KEY, nextRegion.id);
    notifyListeners();
  };

  return (
    <RegionContext.Provider
      value={{
        region,
        setRegion,
        isHydrated,
      }}
    >
      {children}
    </RegionContext.Provider>
  );
}

export function useRegion() {
  const context = useContext(RegionContext);

  if (!context) {
    throw new Error(
      "useRegion must be used inside RegionProvider"
    );
  }

  return context;
}
