import type { Site } from "@/types/directory";

export const FAVORITES_KEY = "favorites";
export const RECENT_KEY = "recentlyVisited";
export const EMPTY_FAVORITES: string[] = [];
export const EMPTY_RECENT: Site[] = [];

const storageListeners = new Set<() => void>();

export function notifyStorageListeners() {
  for (const listener of storageListeners) {
    listener();
  }
}

export function subscribeLocalStorage(callback: () => void) {
  storageListeners.add(callback);

  const handleStorage = (event: StorageEvent) => {
    if (event.key === FAVORITES_KEY || event.key === RECENT_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

let cachedFavoritesRaw: string | null | undefined = undefined;
let cachedFavoritesParsed: string[] = EMPTY_FAVORITES;

export function getFavoritesSnapshot(): string[] {
  const raw = localStorage.getItem(FAVORITES_KEY);
  if (raw === cachedFavoritesRaw) {
    return cachedFavoritesParsed;
  }

  cachedFavoritesRaw = raw;
  if (!raw) {
    cachedFavoritesParsed = EMPTY_FAVORITES;
    return cachedFavoritesParsed;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    cachedFavoritesParsed = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_FAVORITES;
  } catch {
    cachedFavoritesParsed = EMPTY_FAVORITES;
  }

  return cachedFavoritesParsed;
}

let cachedRecentRaw: string | null | undefined = undefined;
let cachedRecentParsed: Site[] = EMPTY_RECENT;

export function getRecentSnapshot(): Site[] {
  const raw = localStorage.getItem(RECENT_KEY);
  if (raw === cachedRecentRaw) {
    return cachedRecentParsed;
  }

  cachedRecentRaw = raw;
  if (!raw) {
    cachedRecentParsed = EMPTY_RECENT;
    return cachedRecentParsed;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    cachedRecentParsed = Array.isArray(parsed)
      ? parsed.filter(
          (item): item is Site =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as Site).name === "string" &&
            typeof (item as Site).url === "string"
        )
      : EMPTY_RECENT;
  } catch {
    cachedRecentParsed = EMPTY_RECENT;
  }

  return cachedRecentParsed;
}

export function addRecentlyVisitedSite(site: Site) {
  const current = getRecentSnapshot();
  const updated = [
    site,
    ...current.filter((item) => item.url !== site.url),
  ].slice(0, 8);

  localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  notifyStorageListeners();
}

export function clearRecentlyVisitedSites() {
  localStorage.removeItem(RECENT_KEY);
  notifyStorageListeners();
}
