"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Search, Sparkles, Clock, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import SiteCard from "@/components/SiteCard";
import HeroAtmosphere from "@/components/HeroAtmosphere";
import { useRegion } from "@/components/RegionProvider";
import type { Category, Site } from "@/types/directory";
import { getExternalSiteUrl, getFaviconUrl } from "@/lib/url";
import { getFeaturedSites, getRecentlyAddedSites } from "@/lib/discovery";
import {
  FAVORITES_KEY,
  EMPTY_FAVORITES,
  EMPTY_RECENT,
  subscribeLocalStorage,
  notifyStorageListeners,
  getFavoritesSnapshot,
  getRecentSnapshot,
  addRecentlyVisitedSite,
  clearRecentlyVisitedSites,
} from "@/lib/storage";

export default function Home() {
  const { region, isHydrated } = useRegion();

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
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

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
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (scrollUnlockTimerRef.current) {
        clearTimeout(scrollUnlockTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError(false);
        setData([]);

        const res = await fetch(
          `/api/data?region=${encodeURIComponent(region.id)}`,
          {
            signal: controller.signal,
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch region data");
        }

        const json = await res.json();

        if (!Array.isArray(json.categories)) {
          throw new Error("Invalid region data");
        }

        setData(json.categories);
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

    return () => {
      controller.abort();
    };
  }, [region.id, isHydrated]);

  const handleCategorySelect = useCallback((category: string) => {
    setActiveCategory(category);

    scrollLockRef.current = true;
    if (scrollUnlockTimerRef.current) {
      clearTimeout(scrollUnlockTimerRef.current);
    }
    scrollUnlockTimerRef.current = setTimeout(() => {
      scrollLockRef.current = false;
    }, 650);

    if (category === "All") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const element = document.getElementById(`category-${category}`);
    if (!element) {
      return;
    }

    const navbar = document.querySelector(".top-navbar") as HTMLElement | null;
    const navbarHeight = navbar?.offsetHeight ?? 72;
    const targetPosition =
      element.getBoundingClientRect().top + window.scrollY - navbarHeight - 20;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth",
    });
  }, []);

  const addRecentlyVisited = useCallback((site: Site) => {
    addRecentlyVisitedSite(site);
  }, []);

  const toggleFavorite = (url: string) => {
    const current = getFavoritesSnapshot();
    const updated = current.includes(url)
      ? current.filter((favorite) => favorite !== url)
      : [...current, url];

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    notifyStorageListeners();

    if (updated.length === 0 && activeCategory === "Favorites") {
      setActiveCategory("All");
    }
  };

  const copyUrl = useCallback(async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);

      setCopiedUrl(url);

      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedUrl(null);
      }, 1500);
    } catch (err) {
      console.error("Failed to copy URL:", err);
    }
  }, []);

  const favoriteSites = useMemo(
    () =>
      data
        .flatMap((category) => category.sites)
        .filter((site) => favorites.includes(site.url)),
    [data, favorites]
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        data.map((category) => [
          category.name,
          category.sites.length,
        ])
      ),
    [data]
  );

  const hasFavorites = favoriteSites.length > 0;

  const finalData = useMemo(() => {
    const categories = hasFavorites
      ? [
        {
          name: "Favorites",
          sites: favoriteSites,
        },
        ...data,
      ]
      : data;

    const query = search.trim().toLowerCase();

    return categories
      .map((category) => ({
        ...category,
        sites: category.sites.filter((site) =>
          site.name.toLowerCase().includes(query)
        ),
      }))
      .filter((category) => category.sites.length > 0);
  }, [data, favoriteSites, hasFavorites, search]);

  const totalSitesCount = useMemo(
    () => data.reduce((sum, category) => sum + category.sites.length, 0),
    [data]
  );

  const featuredSites = useMemo(() => getFeaturedSites(data), [data]);
  const recentlyAddedSites = useMemo(
    () => getRecentlyAddedSites(data),
    [data]
  );
  const isSearching = search.trim().length > 0;

  useEffect(() => {
    if (loading || error || finalData.length === 0) {
      return;
    }

    const heroElement = document.getElementById("discovery-hero");
    const sections = finalData
      .map((category) => document.getElementById(`category-${category.name}`))
      .filter((el): el is HTMLElement => el !== null);

    if (!heroElement && sections.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (scrollLockRef.current) {
          return;
        }

        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          const targetId = visible[0].target.id;
          if (targetId === "discovery-hero") {
            setActiveCategory("All");
          } else {
            setActiveCategory(targetId.replace(/^category-/, ""));
          }
        }
      },
      {
        rootMargin: "-90px 0px -65% 0px",
        threshold: 0,
      }
    );

    if (heroElement) {
      observer.observe(heroElement);
    }

    for (const section of sections) {
      observer.observe(section);
    }

    return () => {
      observer.disconnect();
    };
  }, [loading, error, finalData]);

  return (
    <main className="letswatch-app min-h-screen text-white">
      <Navbar
        search={search}
        setSearch={setSearch}
        data={data}
        favorites={favorites}
      />

      <div className="letswatch-layout">
        <Sidebar
          categories={[
            "All",
            ...(hasFavorites ? ["Favorites"] : []),
            ...data.map((category) => category.name),
          ]}
          counts={{
            All: totalSitesCount,
            ...counts,
            ...(hasFavorites
              ? { Favorites: favoriteSites.length }
              : {}),
          }}
          activeCategory={activeCategory}
          setActiveCategory={handleCategorySelect}
        />

        <section className="content-area">
          {/* DISCOVERY HERO */}
          <header id="discovery-hero" className="discovery-hero">
            <HeroAtmosphere />
            <div className="discovery-hero-top">
              <div className="discovery-hero-copy">
                <p className="discovery-eyebrow">
                  LET&apos;SWATCH · DISCOVER. EXPLORE. WATCH.
                </p>
                <h1>Your next destination starts here.</h1>
                <p className="discovery-subtitle">
                  Discover streaming platforms, anime sites, manga libraries,
                  live TV and more across curated regional directories.
                </p>
              </div>

              <div className="discovery-stats" aria-label="Directory statistics">
                <div className="discovery-stat">
                  <span className="discovery-stat-value">
                    {loading ? "—" : error ? "0" : totalSitesCount}
                  </span>
                  <span className="discovery-stat-label">Websites</span>
                </div>
                <div className="discovery-stat">
                  <span className="discovery-stat-value">
                    {loading ? "—" : error ? "0" : data.length}
                  </span>
                  <span className="discovery-stat-label">Categories</span>
                </div>
                <div className="discovery-stat">
                  <span className="discovery-stat-value">{region.name}</span>
                  <span className="discovery-stat-label">Region</span>
                </div>
              </div>
            </div>

            <div className="discovery-search-row">
              <div className="discovery-search-input">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Filter ${region.name} sites by name...`}
                  aria-label="Filter websites in the directory"
                />
                {isSearching && (
                  <button
                    type="button"
                    className="discovery-search-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear search filter"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </header>

          {!loading && !error && !isSearching && recentlyVisited.length > 0 && (
            <section className="recently-visited" aria-label="Recently visited websites">
              <div className="recently-visited-header">
                <div className="recently-visited-title">
                  <span>◷</span>
                  <h2>Recently Visited</h2>
                </div>

                <button
                  type="button"
                  className="recently-visited-clear"
                  onClick={clearRecentlyVisitedSites}
                >
                  × Clear
                </button>
              </div>

              <div className="recently-visited-list">
                {recentlyVisited.map((site) => {
                  const link = getExternalSiteUrl(site.url);

                  return (
                    <a
                      key={site.url}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="recently-visited-item"
                      onClick={() => addRecentlyVisited(site)}
                    >
                      <img
                        src={site.logo || getFaviconUrl(site.url)}
                        alt=""
                        width={20}
                        height={20}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />

                      <span>{site.name}</span>
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {!loading && !error && !isSearching && featuredSites.length > 0 && (
            <section
              className="discovery-section featured-section"
              aria-label="Featured websites"
            >
              <div className="category-header">
                <div>
                  <h2>Featured</h2>
                  <span className="discovery-badge">
                    <Sparkles size={12} aria-hidden="true" />
                    Curated
                  </span>
                </div>
                <p>Notable platforms available in {region.name}.</p>
              </div>

              <div className="featured-grid">
                {featuredSites.map((site) => {
                  const link = getExternalSiteUrl(site.url);

                  return (
                    <SiteCard
                      key={`featured-${site.url}`}
                      site={site}
                      isFavorite={favorites.includes(site.url)}
                      isCopied={copiedUrl === link}
                      onToggleFavorite={toggleFavorite}
                      onCopyUrl={copyUrl}
                      onVisit={addRecentlyVisited}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {!loading && !error && !isSearching && recentlyAddedSites.length > 0 && (
            <section
              className="discovery-section recently-added-section"
              aria-label="Recently added websites"
            >
              <div className="category-header">
                <div>
                  <h2>Recently Added</h2>
                  <span className="discovery-badge">
                    <Clock size={12} aria-hidden="true" />
                    {recentlyAddedSites.length}
                  </span>
                </div>
                <p>Latest verified additions in {region.name}.</p>
              </div>

              <div className="featured-grid">
                {recentlyAddedSites.map((site) => {
                  const link = getExternalSiteUrl(site.url);

                  return (
                    <SiteCard
                      key={`recent-add-${site.url}`}
                      site={site}
                      isFavorite={favorites.includes(site.url)}
                      isCopied={copiedUrl === link}
                      onToggleFavorite={toggleFavorite}
                      onCopyUrl={copyUrl}
                      onVisit={addRecentlyVisited}
                    />
                  );
                })}
              </div>
            </section>
          )}
          {loading && (
            <div className="region-status">
              <div className="region-spinner" />

              <h2>
                Loading {region.name}...
              </h2>

              <p>
                Fetching the latest sites for your region.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="region-status">
              <div className="region-status-icon">
                ⚠️
              </div>

              <h2>
                Couldn&apos;t load {region.name}
              </h2>

              <p>
                We couldn&apos;t fetch the sites for this
                region. Please try again.
              </p>

              <button
                type="button"
                className="region-retry-button"
                onClick={() => {
                  window.location.reload();
                }}
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && isSearching && finalData.length === 0 && (
            <div className="directory-empty-state">
              <h2>No matching websites</h2>
              <p>
                No sites in {region.name} matched &ldquo;{search.trim()}&rdquo;.
              </p>
              <button
                type="button"
                className="region-retry-button"
                onClick={() => setSearch("")}
              >
                Clear search
              </button>
            </div>
          )}

          {!loading &&
            !error &&
            finalData.map((category) => (
              <section
                key={category.name}
                id={`category-${category.name}`}
                className="category-section"
              >
                <div className="category-header">
                  <div>
                    <h2>{category.name}</h2>

                    <span>
                      {category.sites.length}
                    </span>
                  </div>

                  <p>
                    {category.name === "Movies & Shows"
                      ? "Streaming sites for movies and TV."
                      : category.name === "Anime"
                        ? "Anime streaming and aggregators."
                        : `Sites and services for ${category.name.toLowerCase()}.`}
                  </p>
                </div>

                <div className="sites-grid">
                  {category.sites.map((site, index) => {
                    const link = getExternalSiteUrl(site.url);

                    return (
                      <SiteCard
                        key={`${site.url}-${category.name}-${index}`}
                        site={site}
                        isFavorite={favorites.includes(site.url)}
                        isCopied={copiedUrl === link}
                        onToggleFavorite={toggleFavorite}
                        onCopyUrl={copyUrl}
                        onVisit={addRecentlyVisited}
                      />
                    );
                  })}
                </div>
              </section>
            ))}
        </section>
      </div>
    </main>
  );
}