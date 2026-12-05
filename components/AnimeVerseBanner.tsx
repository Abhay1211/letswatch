"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Sparkles, X } from "lucide-react";

const ANIMEVERSE_URL = "https://animeverse-byzera.vercel.app";
const ANIMEVERSE_FAVICON = "https://animeverse-byzera.vercel.app/favicon.ico";
const DISMISS_STORAGE_KEY = "letswatch-animeverse-banner-dismissed";
const DISMISS_EVENT = "letswatch-animeverse-banner-change";

function subscribeDismiss(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(DISMISS_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DISMISS_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getDismissSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function AnimeVerseBanner() {
  const isDismissed = useSyncExternalStore(
    subscribeDismiss,
    getDismissSnapshot,
    () => false
  );
  const [logoFailed, setLogoFailed] = useState(false);

  if (isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  };

  return (
    <aside
      className="card animeverse-banner"
      aria-label="Featured Project: AnimeVerse"
    >
      <div className="animeverse-banner-glow" aria-hidden="true" />

      <div className="animeverse-banner-inner">
        <div className="animeverse-banner-brand">
          <div className="animeverse-banner-logo" aria-hidden="true">
            {!logoFailed ? (
              <img
                src={ANIMEVERSE_FAVICON}
                alt=""
                width={32}
                height={32}
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <span>AV</span>
            )}
          </div>

          <div className="animeverse-banner-copy">
            <span className="animeverse-banner-label">
              <Sparkles size={12} aria-hidden="true" />
              <span>Featured Project</span>
            </span>

            <div className="animeverse-banner-title-row">
              <h2 className="animeverse-banner-title">AnimeVerse</h2>
              <p className="animeverse-banner-subtitle">
                Watch your favorite anime for free. Discover more on AnimeVerse.
              </p>
            </div>
          </div>
        </div>

        <div className="animeverse-banner-actions">
          <a
            href={ANIMEVERSE_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="animeverse-banner-cta"
          >
            <span>Explore AnimeVerse</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="animeverse-banner-dismiss"
            onClick={handleDismiss}
            aria-label="Dismiss AnimeVerse featured project banner for this session"
            title="Dismiss for this session"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
}
