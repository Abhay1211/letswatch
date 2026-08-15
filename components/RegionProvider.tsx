"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Region = {
  id: string;
  name: string;
  flag: string;
};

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
    id: "kurdistan",
    name: "Kurdistan",
    flag: "☀️",
  },
];

type RegionContextValue = {
  region: Region;
  setRegion: (regionId: string) => void;
};

const RegionContext = createContext<RegionContextValue | null>(null);

const STORAGE_KEY = "letswatch-region";
const DEFAULT_REGION = REGIONS[0];

export function RegionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [region, setRegionState] =
    useState<Region>(DEFAULT_REGION);

  useEffect(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);

    if (!savedId) {
      return;
    }

    const savedRegion = REGIONS.find(
      (item) => item.id === savedId,
    );

    if (savedRegion) {
      setRegionState(savedRegion);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, region.id);
  }, [region]);

  const setRegion = (regionId: string) => {
    const nextRegion = REGIONS.find(
      (item) => item.id === regionId,
    );

    if (!nextRegion) {
      return;
    }

    setRegionState(nextRegion);
  };

  return (
    <RegionContext.Provider
      value={{
        region,
        setRegion,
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
      "useRegion must be used inside RegionProvider",
    );
  }

  return context;
}