"use client";

import { useState, type PointerEvent } from "react";
import { Copy, Check, ExternalLink, Star } from "lucide-react";
import type { Site } from "@/types/directory";
import {
  getDisplayHost,
  getExternalSiteUrl,
  getFaviconUrl,
} from "@/lib/url";

type SiteCardProps = {
  site: Site;
  categoryId: string;
  isFavorite: boolean;
  isCopied: boolean;
  onToggleFavorite: (site: Site, categoryId: string) => void;
  onCopyUrl: (externalUrl: string) => void;
  onVisit: (site: Site) => void;
};

export default function SiteCard({
  site,
  categoryId,
  isFavorite,
  isCopied,
  onToggleFavorite,
  onCopyUrl,
  onVisit,
}: SiteCardProps) {
  const externalUrl = getExternalSiteUrl(site.url);
  const faviconUrl = getFaviconUrl(site.url);
  const displayHost = getDisplayHost(site.url).replace(/^www\./i, "");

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
    setFallbackStep((prev) => (prev === 0 ? 1 : 2));
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <div
      className={`card site-card ${isFavorite ? "is-starred" : ""}`}
      onPointerMove={handlePointerMove}
    >
      {/* Cursor spotlight overlays */}
      <div className="card-spotlight-fill" aria-hidden="true" />
      <div className="card-spotlight-ring" aria-hidden="true" />

      {/* Optional status badge */}
      {site.status && (
        <span
          className={`site-status-badge status-${site.status}`}
          aria-label={`Status: ${site.status}`}
        >
          {site.status === "down" && (
            <span className="status-dot pulse-dot" aria-hidden="true" />
          )}
          {site.status}
        </span>
      )}

      <a
        href={externalUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="site-card-link"
        onClick={() => onVisit(site)}
        aria-label={`Open ${site.name} (${displayHost}) in a new tab`}
      >
        <div className="site-logo">
          {activeSrc ? (
            <img
              src={activeSrc}
              alt={site.name}
              loading="lazy"
              decoding="async"
              onError={handleImageError}
            />
          ) : (
            <span className="site-name-fallback">{site.name}</span>
          )}
        </div>

        <div className="site-footer-host">
          <ExternalLink size={9} aria-hidden="true" />
          <span>{displayHost}</span>
        </div>
      </a>

      <button
        type="button"
        onClick={() => onToggleFavorite(site, categoryId)}
        className={`favorite-button ${isFavorite ? "is-favorite" : ""}`}
        aria-label={
          isFavorite
            ? `Remove ${site.name} from favorites`
            : `Add ${site.name} to favorites`
        }
        aria-pressed={isFavorite}
      >
        <Star
          size={14}
          fill={isFavorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>

      <button
        type="button"
        className="copy-button"
        onClick={() => onCopyUrl(externalUrl)}
        aria-label={
          isCopied ? `Copied ${site.name} URL` : `Copy ${site.name} URL`
        }
      >
        {isCopied ? <Check size={12} /> : <Copy size={12} />}
      </button>
    </div>
  );
}
