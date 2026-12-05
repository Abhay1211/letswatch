"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Fuse from "fuse.js";
import { Search, Star, ExternalLink, Hash, Globe } from "lucide-react";
import type { Category, FavoriteEntry, Site } from "@/types/directory";
import { toCategoryId } from "@/types/directory";
import { REGIONS, useRegion } from "@/components/RegionProvider";
import { getExternalSiteUrl, getFaviconUrl } from "@/lib/url";
import { addRecentlyVisitedSite, toggleFavoriteEntry } from "@/lib/storage";

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  data: Category[];
  favorites: FavoriteEntry[];
  onJumpCategory: (categoryName: string) => void;
};

type SearchSiteRecord = Site & {
  categoryName: string;
  categoryId: string;
};

type PaletteAction =
  | { kind: "site"; id: string; site: SearchSiteRecord }
  | { kind: "category"; id: string; name: string; count: number }
  | { kind: "region"; id: string; regionId: string; name: string };

export default function CommandPalette({
  open,
  onClose,
  data,
  favorites,
  onJumpCategory,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const activeItemRef = useRef<HTMLDivElement>(null);

  const { region, setRegion } = useRegion();

  const allSites = useMemo<SearchSiteRecord[]>(
    () =>
      data.flatMap((category) =>
        category.sites.map((site) => ({
          ...site,
          categoryName: category.name,
          categoryId: toCategoryId(category.name),
        }))
      ),
    [data]
  );

  const fuse = useMemo(
    () =>
      new Fuse(allSites, {
        keys: [
          { name: "name", weight: 0.7 },
          { name: "tags", weight: 0.2 },
          { name: "categoryName", weight: 0.1 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
      }),
    [allSites]
  );

  const trimmed = query.trim();
  const favoriteUrls = useMemo(
    () => new Set(favorites.map((f) => f.url)),
    [favorites]
  );

  const favoriteMatches = useMemo<SearchSiteRecord[]>(() => {
    if (trimmed) return [];
    return favorites.slice(0, 5).map((fav) => ({
      name: fav.name,
      url: fav.url,
      logo: fav.logo,
      categoryName: fav.categoryId,
      categoryId: fav.categoryId,
    }));
  }, [trimmed, favorites]);

  const siteMatches = useMemo<SearchSiteRecord[]>(() => {
    if (!trimmed) {
      return allSites.slice(0, 12);
    }
    return fuse
      .search(trimmed, { limit: 20 })
      .map((res) => res.item);
  }, [trimmed, allSites, fuse]);

  const categoryMatches = useMemo(() => {
    if (!trimmed) {
      return data.slice(0, 6);
    }
    const lower = trimmed.toLowerCase();
    return data.filter((c) => c.name.toLowerCase().includes(lower)).slice(0, 6);
  }, [trimmed, data]);

  const regionMatches = useMemo(() => {
    if (!trimmed) return [];
    const lower = trimmed.toLowerCase();
    return REGIONS.filter(
      (r) =>
        r.name.toLowerCase().includes(lower) ||
        r.id.toLowerCase().includes(lower)
    ).slice(0, 5);
  }, [trimmed]);

  const actions = useMemo<PaletteAction[]>(() => {
    const list: PaletteAction[] = [];
    for (const site of favoriteMatches) {
      list.push({ kind: "site", id: `fav-${site.url}`, site });
    }
    for (const site of siteMatches) {
      list.push({
        kind: "site",
        id: `site-${site.url}-${site.categoryId}`,
        site,
      });
    }
    for (const cat of categoryMatches) {
      list.push({
        kind: "category",
        id: `cat-${cat.name}`,
        name: cat.name,
        count: cat.sites.length,
      });
    }
    for (const reg of regionMatches) {
      list.push({
        kind: "region",
        id: `reg-${reg.id}`,
        regionId: reg.id,
        name: reg.name,
      });
    }
    return list;
  }, [favoriteMatches, siteMatches, categoryMatches, regionMatches]);

  const safeIndex =
    actions.length === 0 ? -1 : Math.min(activeIndex, actions.length - 1);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [open]);

  useEffect(() => {
    if (open && safeIndex >= 0) {
      activeItemRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [open, safeIndex]);

  const executeAction = (action: PaletteAction) => {
    if (action.kind === "site") {
      addRecentlyVisitedSite({
        name: action.site.name,
        url: action.site.url,
        logo: action.site.logo,
      });
      window.open(
        getExternalSiteUrl(action.site.url),
        "_blank",
        "noreferrer noopener"
      );
      onClose();
    } else if (action.kind === "category") {
      onJumpCategory(action.name);
      onClose();
    } else if (action.kind === "region") {
      setRegion(action.regionId);
      onClose();
    }
  };

  if (!open) return null;

  let cursor = 0;

  return (
    <div
      className="palette-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className="palette-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
            return;
          }
          if (actions.length === 0) return;

          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % actions.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) =>
              prev <= 0 ? actions.length - 1 : prev - 1
            );
          } else if (e.key === "Enter" && safeIndex >= 0) {
            e.preventDefault();
            const chosen = actions[safeIndex];
            if (chosen) executeAction(chosen);
          }
        }}
      >
        <div className="palette-input-row">
          <Search size={17} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search sites, categories, regions..."
            aria-label="Search sites, categories, and regions"
          />
          <kbd className="palette-kbd" onClick={onClose}>
            ESC
          </kbd>
        </div>

        <div className="palette-results" role="listbox" aria-label="Search results">
          {favoriteMatches.length > 0 && (
            <div className="palette-group">
              <div className="palette-group-title">Your favorites</div>
              {favoriteMatches.map((site) => {
                const idx = cursor++;
                const isSelected = idx === safeIndex;
                const action = actions[idx];
                return (
                  <div
                    key={`pal-fav-${site.url}`}
                    ref={isSelected ? activeItemRef : undefined}
                    role="option"
                    aria-selected={isSelected}
                    className={`palette-row ${isSelected ? "is-selected" : ""}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => action && executeAction(action)}
                  >
                    <img
                      src={site.logo || getFaviconUrl(site.url)}
                      alt=""
                      width={20}
                      height={20}
                      className="palette-row-logo"
                    />
                    <span className="palette-row-name">{site.name}</span>
                    <span className="palette-row-meta">{site.categoryName}</span>
                    <button
                      type="button"
                      className="palette-star-btn is-starred"
                      aria-label={`Remove ${site.name} from favorites`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavoriteEntry({
                          name: site.name,
                          url: site.url,
                          logo: site.logo,
                          categoryId: site.categoryId,
                        });
                      }}
                    >
                      <Star size={14} fill="currentColor" />
                    </button>
                    <ExternalLink size={13} className="palette-row-ext" aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          )}

          {siteMatches.length > 0 && (
            <div className="palette-group">
              <div className="palette-group-title">Sites</div>
              {siteMatches.map((site, i) => {
                const idx = cursor++;
                const isSelected = idx === safeIndex;
                const isStarred = favoriteUrls.has(site.url);
                const action = actions[idx];
                return (
                  <div
                    key={`pal-site-${site.url}-${site.categoryId}-${i}`}
                    ref={isSelected ? activeItemRef : undefined}
                    role="option"
                    aria-selected={isSelected}
                    className={`palette-row ${isSelected ? "is-selected" : ""}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => action && executeAction(action)}
                  >
                    <img
                      src={site.logo || getFaviconUrl(site.url)}
                      alt=""
                      width={20}
                      height={20}
                      className="palette-row-logo"
                    />
                    <span className="palette-row-name">{site.name}</span>
                    <span className="palette-row-meta">{site.categoryName}</span>
                    <button
                      type="button"
                      className={`palette-star-btn ${isStarred ? "is-starred" : ""}`}
                      aria-label={
                        isStarred
                          ? `Remove ${site.name} from favorites`
                          : `Add ${site.name} to favorites`
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavoriteEntry({
                          name: site.name,
                          url: site.url,
                          logo: site.logo,
                          categoryId: site.categoryId,
                        });
                      }}
                    >
                      <Star
                        size={14}
                        fill={isStarred ? "currentColor" : "none"}
                      />
                    </button>
                    <ExternalLink size={13} className="palette-row-ext" aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          )}

          {categoryMatches.length > 0 && (
            <div className="palette-group">
              <div className="palette-group-title">Categories</div>
              {categoryMatches.map((cat) => {
                const idx = cursor++;
                const isSelected = idx === safeIndex;
                const action = actions[idx];
                return (
                  <div
                    key={`pal-cat-${cat.name}`}
                    ref={isSelected ? activeItemRef : undefined}
                    role="option"
                    aria-selected={isSelected}
                    className={`palette-row ${isSelected ? "is-selected" : ""}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => action && executeAction(action)}
                  >
                    <Hash size={15} className="palette-row-icon" aria-hidden="true" />
                    <span className="palette-row-name">{cat.name}</span>
                    <span className="palette-row-meta">{cat.sites.length} sites</span>
                  </div>
                );
              })}
            </div>
          )}

          {regionMatches.length > 0 && (
            <div className="palette-group">
              <div className="palette-group-title">Regions</div>
              {regionMatches.map((reg) => {
                const idx = cursor++;
                const isSelected = idx === safeIndex;
                const action = actions[idx];
                return (
                  <div
                    key={`pal-reg-${reg.id}`}
                    ref={isSelected ? activeItemRef : undefined}
                    role="option"
                    aria-selected={isSelected}
                    className={`palette-row ${isSelected ? "is-selected" : ""}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => action && executeAction(action)}
                  >
                    <Globe size={15} className="palette-row-icon" aria-hidden="true" />
                    <span className="palette-row-name">{reg.name}</span>
                    <span className="palette-row-meta">
                      {region.id === reg.id ? "Active" : "Switch region"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {actions.length === 0 && (
            <div className="palette-empty">
              No results found for &ldquo;{trimmed}&rdquo;.
            </div>
          )}
        </div>

        <div className="palette-footer">
          <span>↑↓ navigate · ↵ open</span>
        </div>
      </div>
    </div>
  );
}
