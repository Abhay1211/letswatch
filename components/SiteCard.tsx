"use client";

import { useState } from "react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import type { Site } from "@/types/directory";
import {
  getDisplayHost,
  getExternalSiteUrl,
  getFaviconUrl,
  getSiteInitials,
} from "@/lib/url";

type SiteCardProps = {
  site: Site;
  isFavorite: boolean;
  isCopied: boolean;
  onToggleFavorite: (url: string) => void;
  onCopyUrl: (externalUrl: string) => void;
  onVisit: (site: Site) => void;
};

export default function SiteCard({
  site,
  isFavorite,
  isCopied,
  onToggleFavorite,
  onCopyUrl,
  onVisit,
}: SiteCardProps) {
  const externalUrl = getExternalSiteUrl(site.url);
  const faviconUrl = getFaviconUrl(site.url);
  const displayHost = getDisplayHost(site.url);
  const initials = getSiteInitials(site.name);

  // 0 = primary site.logo (if provided), 1 = Google favicon fallback, 2 = monogram fallback
  const [fallbackStep, setFallbackStep] = useState<0 | 1 | 2>(
    site.logo ? 0 : 1
  );

  const activeSrc =
    fallbackStep === 0 && site.logo
      ? site.logo
      : fallbackStep <= 1
        ? faviconUrl
        : null;

  const handleImageError = () => {
    setFallbackStep((prev) => {
      if (prev === 0) return 1;
      return 2;
    });
  };

  return (
    <article className="site-card">
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="site-card-link"
        onClick={() => onVisit(site)}
        aria-label={`Open ${site.name} (${displayHost}) in a new tab`}
      >
        <div className="site-logo" aria-hidden="true">
          {activeSrc ? (
            <img
              src={activeSrc}
              alt=""
              loading="lazy"
              decoding="async"
              onError={handleImageError}
            />
          ) : (
            <span className="site-logo-fallback">{initials}</span>
          )}
        </div>

        <div className="site-name">{site.name}</div>

        <div className="site-url">
          <ArrowUpRight size={11} aria-hidden="true" />
          <span>{displayHost}</span>
        </div>
      </a>

      <button
        type="button"
        onClick={() => onToggleFavorite(site.url)}
        className={`favorite-button ${isFavorite ? "is-favorite" : ""}`}
        aria-label={
          isFavorite
            ? `Remove ${site.name} from favorites`
            : `Add ${site.name} to favorites`
        }
        aria-pressed={isFavorite}
      >
        {isFavorite ? "★" : "☆"}
      </button>

      <button
        type="button"
        className="copy-button"
        onClick={() => onCopyUrl(externalUrl)}
        aria-label={
          isCopied ? `Copied ${site.name} URL` : `Copy ${site.name} URL`
        }
      >
        {isCopied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </article>
  );
}
