import type { FavoriteEntry, Site } from "@/types/directory";

export const FAVORITES_KEY = "favorites-v1";
export const RECENT_KEY = "recents-v1";
export const FAVORITES_CHANGED_EVENT = "favorites-changed";
export const RECENTS_CHANGED_EVENT = "recents-changed";

export const EMPTY_FAVORITES: FavoriteEntry[] = [];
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

  const handleCustom = () => {
    callback();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(FAVORITES_CHANGED_EVENT, handleCustom);
  window.addEventListener(RECENTS_CHANGED_EVENT, handleCustom);

  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(FAVORITES_CHANGED_EVENT, handleCustom);
    window.removeEventListener(RECENTS_CHANGED_EVENT, handleCustom);
  };
}

let cachedFavoritesRaw: string | null | undefined = undefined;
let cachedFavoritesParsed: FavoriteEntry[] = EMPTY_FAVORITES;

export function getFavoritesSnapshot(): FavoriteEntry[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(FAVORITES_KEY);
  } catch {
    return EMPTY_FAVORITES;
  }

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
      ? parsed.filter(
          (item): item is FavoriteEntry =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as FavoriteEntry).name === "string" &&
            typeof (item as FavoriteEntry).url === "string" &&
            typeof (item as FavoriteEntry).categoryId === "string"
        )
      : EMPTY_FAVORITES;
  } catch {
    cachedFavoritesParsed = EMPTY_FAVORITES;
  }

  return cachedFavoritesParsed;
}

export function toggleFavoriteEntry(entry: Omit<FavoriteEntry, "starredAt">): boolean {
  const current = getFavoritesSnapshot();
  const exists = current.some((item) => item.url === entry.url);
  const updated: FavoriteEntry[] = exists
    ? current.filter((item) => item.url !== entry.url)
    : [{ ...entry, starredAt: Date.now() }, ...current];

  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(FAVORITES_CHANGED_EVENT));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  notifyStorageListeners();
  return !exists;
}

let cachedRecentRaw: string | null | undefined = undefined;
let cachedRecentParsed: Site[] = EMPTY_RECENT;

export function getRecentSnapshot(): Site[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(RECENT_KEY);
  } catch {
    return EMPTY_RECENT;
  }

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

  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(RECENTS_CHANGED_EVENT));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  notifyStorageListeners();
}

export function pruneRecentlyVisitedSites(validUrls: Set<string>) {
  if (validUrls.size === 0) {
    return;
  }
  const current = getRecentSnapshot();
  if (current.length === 0) {
    return;
  }
  const filtered = current.filter((item) => validUrls.has(item.url));
  if (filtered.length === current.length) {
    return;
  }

  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new CustomEvent(RECENTS_CHANGED_EVENT));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  notifyStorageListeners();
}

export function clearRecentlyVisitedSites() {
  try {
    localStorage.removeItem(RECENT_KEY);
    window.dispatchEvent(new CustomEvent(RECENTS_CHANGED_EVENT));
  } catch {
    // Ignore storage errors
  }
  notifyStorageListeners();
}
