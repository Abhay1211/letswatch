"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Film,
  Tv,
  BookOpen,
  Radio,
  CreditCard,
  Smartphone,
  Compass,
  Star,
  Clock,
  Globe,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import AnimeVerseBanner from "@/components/AnimeVerseBanner";
import Sidebar from "@/components/Sidebar";
import SiteCard from "@/components/SiteCard";
import WavyBackground from "@/components/WavyBackground";
import Footer from "@/components/Footer";
import { REGIONS, useRegion } from "@/components/RegionProvider";
import type { Category, Site } from "@/types/directory";
import { toCategoryId } from "@/types/directory";
import { getExternalSiteUrl, getFaviconUrl } from "@/lib/url";
import {
  EMPTY_FAVORITES,
  EMPTY_RECENT,
  subscribeLocalStorage,
  getFavoritesSnapshot,
  getRecentSnapshot,
  toggleFavoriteEntry,
  addRecentlyVisitedSite,
  pruneRecentlyVisitedSites,
  clearRecentlyVisitedSites,
} from "@/lib/storage";

const categoryIcons: Record<string, typeof Film> = {
  "Movies & Shows": Film,
  Anime: Tv,
  Manga: BookOpen,
  "Live TV & Sports": Radio,
  "Paid Services": CreditCard,
  Paid: CreditCard,
  Apps: Smartphone,
};

function getCategoryDescription(name: string): string {
  if (name === "Movies & Shows") {
    return "Streaming sites for movies and TV.";
  }
  if (name === "Anime") {
    return "Anime streaming and aggregators.";
  }
  return `Sites and services for ${name.toLowerCase()}.`;
}

export default function Home() {
  const { region, setRegion, isHydrated } = useRegion();

  const [data, setData] = useState<Category[]>([]);
  const favorites = useSyncExternalStore(
    subscribeLocalStorage,
    getFavoritesSnapshot,
    () => EMPTY_FAVORITES
  );
  const recentlyVisited = useSyncExternalStore(
    subscribeLocalStorage,
    getRecentSnapshot,
    () => EMPTY_RECENT
  );

  const [activeSection, setActiveSection] = useState("Movies & Shows");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollLockRef = useRef(false);
  const scrollUnlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (scrollUnlockTimerRef.current)
        clearTimeout(scrollUnlockTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError(false);
        setData([]);

        const res = await fetch(
          `/api/data?region=${encodeURIComponent(region.id)}`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch region data");
        }

        const json = await res.json();
        if (!Array.isArray(json.categories)) {
          throw new Error("Invalid region data");
        }

        const categories = json.categories as Category[];
        setData(categories);

        const validUrls = new Set(
          categories.flatMap((cat) => cat.sites.map((s) => s.url))
        );
        pruneRecentlyVisitedSites(validUrls);

        if (categories.length > 0) {
          setActiveSection(categories[0].name);
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        console.error("Failed to load region data:", err);
        setData([]);
        setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    load();
    return () => controller.abort();
  }, [region.id, isHydrated]);

  const handleSelectSection = useCallback((sectionKey: string) => {
    setActiveSection(sectionKey);

    scrollLockRef.current = true;
    if (scrollUnlockTimerRef.current) {
      clearTimeout(scrollUnlockTimerRef.current);
    }
    scrollUnlockTimerRef.current = setTimeout(() => {
      scrollLockRef.current = false;
    }, 650);

    const targetId =
      sectionKey === "Favorites"
        ? "cat-favorites"
        : `cat-${toCategoryId(sectionKey)}`;

    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleToggleFavorite = useCallback((site: Site, categoryId: string) => {
    toggleFavoriteEntry({
      name: site.name,
      url: site.url,
      logo: site.logo,
      categoryId,
    });
  }, []);

  const handleVisit = useCallback((site: Site) => {
    addRecentlyVisitedSite(site);
  }, []);

  const copyUrl = useCallback(async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedUrl(null);
      }, 1200);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  }, []);

  const favoriteUrls = useMemo(
    () => new Set(favorites.map((f) => f.url)),
    [favorites]
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        data.map((category) => [category.name, category.sites.length])
      ),
    [data]
  );

  const totalSitesCount = useMemo(
    () => data.reduce((sum, category) => sum + category.sites.length, 0),
    [data]
  );

  const hasFavorites = isHydrated && favorites.length > 0;

  // Scroll-spy using IntersectionObserver over #cat-* sections
  useEffect(() => {
    if (loading || error || data.length === 0) return;

    const sectionPairs: Array<{ key: string; el: HTMLElement }> = [];
    if (hasFavorites) {
      const favEl = document.getElementById("cat-favorites");
      if (favEl) sectionPairs.push({ key: "Favorites", el: favEl });
    }
    for (const cat of data) {
      const el = document.getElementById(`cat-${toCategoryId(cat.name)}`);
      if (el) sectionPairs.push({ key: cat.name, el });
    }

    if (sectionPairs.length === 0) return;

    const ratios = new Map<Element, number>();
    const keyByEl = new Map<Element, string>(
      sectionPairs.map((pair) => [pair.el, pair.key])
    );

    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollLockRef.current) return;

        for (const entry of entries) {
          ratios.set(entry.target, entry.intersectionRatio);
        }

        let bestEl: Element | null = null;
        let bestRatio = 0;

        for (const [el, ratio] of ratios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestEl = el;
          }
        }

        if (bestEl) {
          const matchedKey = keyByEl.get(bestEl);
          if (matchedKey) setActiveSection(matchedKey);
        }
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0, 0.25, 0.5, 1],
      }
    );

    for (const pair of sectionPairs) {
      observer.observe(pair.el);
    }

    return () => observer.disconnect();
  }, [loading, error, data, hasFavorites]);

  return (
    <>
      <Navbar
        data={data}
        favorites={favorites}
        onJumpCategory={handleSelectSection}
      />

      <main className="page-main">
        <AnimeVerseBanner />

        {/* HERO */}
        <section className="hero-card" aria-label="Introduction">
          <WavyBackground
            waveOpacity={0.35}
            blur={12}
            speed="slow"
            waveWidth={40}
          />
          <div className="hero-accent-blob" aria-hidden="true" />

          <div className="hero-content-grid">
            <div className="hero-left">
              <div className="hero-brand-row">
                <Image
                  src="/icon.png"
                  alt=""
                  width={42}
                  height={42}
                  className="hero-brand-logo"
                />
                <span className="hero-eyebrow">STREAMING DIRECTORY</span>
              </div>

              <h1>
                Your{" "}
                <span className="hero-gradient-word">Entertainment</span>{" "}
                Directory
              </h1>

              <p className="hero-description">
                Find streaming sites for movies, shows, anime, manga, live TV
                and more across curated regional directories.
              </p>

              {/* Mobile-only stats */}
              <div className="hero-stats hero-stats-mobile">
                <div className="hero-stat-tile">
                  <span className="hero-stat-value">
                    {loading ? "—" : error ? "0" : totalSitesCount}
                  </span>
                  <span className="hero-stat-label">Websites</span>
                </div>
                <div className="hero-stat-tile">
                  <span className="hero-stat-value">
                    {loading ? "—" : error ? "0" : data.length}
                  </span>
                  <span className="hero-stat-label">Categories</span>
                </div>
                <div className="hero-stat-tile">
                  <span className="hero-stat-value">{REGIONS.length}</span>
                  <span className="hero-stat-label">Regions</span>
                </div>
              </div>
            </div>

            {/* Desktop-only stats */}
            <div className="hero-stats hero-stats-desktop">
              <div className="hero-stat-tile">
                <span className="hero-stat-value">
                  {loading ? "—" : error ? "0" : totalSitesCount}
                </span>
                <span className="hero-stat-label">Websites</span>
              </div>
              <div className="hero-stat-tile">
                <span className="hero-stat-value">
                  {loading ? "—" : error ? "0" : data.length}
                </span>
                <span className="hero-stat-label">Categories</span>
              </div>
              <div className="hero-stat-tile">
                <span className="hero-stat-value">{REGIONS.length}</span>
                <span className="hero-stat-label">Regions</span>
              </div>
            </div>
          </div>
        </section>

        {/* MOBILE REGION SELECT (< 768px) */}
        <div className="mobile-region-bar">
          <label htmlFor="mobile-region-select" className="mobile-region-label">
            <Globe size={14} aria-hidden="true" />
            <span>Region</span>
          </label>
          <select
            id="mobile-region-select"
            value={region.id}
            onChange={(e) => setRegion(e.target.value)}
            className="mobile-region-select"
          >
            {REGIONS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {/* TWO-COLUMN DIRECTORY */}
        <div className="directory-layout">
          <Sidebar
            categories={data.map((c) => c.name)}
            counts={counts}
            hasFavorites={hasFavorites}
            favoritesCount={favorites.length}
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
          />

          <div className="directory-main">
            {/* RECENTLY VISITED */}
            {isHydrated && !loading && !error && recentlyVisited.length > 0 && (
              <section
                className="recents-section"
                aria-label="Recently visited websites"
              >
                <div className="recents-header">
                  <div className="recents-title">
                    <Clock size={14} aria-hidden="true" />
                    <h2>Recently visited</h2>
                  </div>
                  <button
                    type="button"
                    className="pill recents-clear-btn"
                    onClick={clearRecentlyVisitedSites}
                  >
                    Clear
                  </button>
                </div>

                <div className="recents-scroller no-scrollbar">
                  {recentlyVisited.map((site) => (
                    <a
                      key={site.url}
                      href={getExternalSiteUrl(site.url)}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="card recents-chip"
                      onClick={() => handleVisit(site)}
                    >
                      <img
                        src={site.logo || getFaviconUrl(site.url)}
                        alt=""
                        width={20}
                        height={20}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <span>{site.name}</span>
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* MOBILE CATEGORY BAR (< 1024px) */}
            {!loading && !error && data.length > 0 && (
              <div
                className="mobile-category-bar no-scrollbar"
                role="navigation"
                aria-label="Mobile categories"
              >
                {hasFavorites && (
                  <button
                    type="button"
                    className="pill mobile-cat-pill"
                    data-active={activeSection === "Favorites"}
                    onClick={() => handleSelectSection("Favorites")}
                  >
                    Favorites ({favorites.length})
                  </button>
                )}
                {data.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    className="pill mobile-cat-pill"
                    data-active={activeSection === cat.name}
                    onClick={() => handleSelectSection(cat.name)}
                  >
                    {cat.name} ({cat.sites.length})
                  </button>
                ))}
              </div>
            )}

            {/* LOADING & ERROR STATES */}
            {loading && (
              <div className="region-status">
                <div className="region-spinner" />
                <h2>Loading {region.name}...</h2>
                <p>Fetching the latest sites for your region.</p>
              </div>
            )}

            {!loading && error && (
              <div className="region-status">
                <div className="region-status-icon" aria-hidden="true">
                  ⚠️
                </div>
                <h2>Couldn&apos;t load {region.name}</h2>
                <p>
                  We couldn&apos;t fetch the sites for this region. Please try
                  again.
                </p>
                <button
                  type="button"
                  className="pill region-retry-btn"
                  data-active="true"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* FAVORITES SECTION */}
            {hasFavorites && !loading && !error && (
              <section
                id="cat-favorites"
                className="category-section"
                aria-label="Favorites"
              >
                <div className="category-header">
                  <div className="category-title-wrap">
                    <Star
                      size={18}
                      fill="currentColor"
                      className="category-icon-accent"
                      aria-hidden="true"
                    />
                    <h2>Favorites</h2>
                    <span className="category-count-badge">
                      {favorites.length}
                    </span>
                  </div>
                  <p className="category-blurb">Your starred websites.</p>
                </div>

                <div className="sites-grid">
                  {favorites.map((fav) => {
                    const link = getExternalSiteUrl(fav.url);
                    return (
                      <SiteCard
                        key={`fav-card-${fav.url}`}
                        site={{
                          name: fav.name,
                          url: fav.url,
                          logo: fav.logo,
                        }}
                        categoryId={fav.categoryId}
                        isFavorite={true}
                        isCopied={copiedUrl === link}
                        onToggleFavorite={handleToggleFavorite}
                        onCopyUrl={copyUrl}
                        onVisit={handleVisit}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* CATEGORY SECTIONS */}
            {!loading &&
              !error &&
              data.map((category) => {
                const Icon = categoryIcons[category.name] ?? Compass;
                const catId = toCategoryId(category.name);

                return (
                  <section
                    key={category.name}
                    id={`cat-${catId}`}
                    className="category-section"
                  >
                    <div className="category-header">
                      <div className="category-title-wrap">
                        <Icon
                          size={18}
                          className="category-icon-accent"
                          aria-hidden="true"
                        />
                        <h2>{category.name}</h2>
                        <span className="category-count-badge">
                          {category.sites.length}
                        </span>
                      </div>
                      <p className="category-blurb">
                        {getCategoryDescription(category.name)}
                      </p>
                    </div>

                    <div className="sites-grid">
                      {category.sites.map((site, index) => {
                        const link = getExternalSiteUrl(site.url);
                        return (
                          <SiteCard
                            key={`${site.url}-${catId}-${index}`}
                            site={site}
                            categoryId={catId}
                            isFavorite={favoriteUrls.has(site.url)}
                            isCopied={copiedUrl === link}
                            onToggleFavorite={handleToggleFavorite}
                            onCopyUrl={copyUrl}
                            onVisit={handleVisit}
                          />
                        );
                      })}
                    </div>
                  </section>
                );
              })}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
