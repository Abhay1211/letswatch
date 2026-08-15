"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { useRegion } from "@/components/RegionProvider";

type Site = {
  name: string;
  url: string;
  logo?: string;
  enabled?: boolean;
};

type Category = {
  name: string;
  sites: Site[];
};

export default function Home() {
  const { region } = useRegion();

  const [data, setData] = useState<Category[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentlyVisited, setRecentlyVisited] = useState<Site[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(false);
        setData([]);

        const res = await fetch(
          `/api/data?region=${region.id}`,
          {
            cache: "no-store",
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
      } catch (error) {
        console.error("Failed to load region data:", error);
        setData([]);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [region.id]);

  useEffect(() => {
    if (activeCategory === "All") {
      return;
    }

    const element = document.getElementById(
      `category-${activeCategory}`
    );

    if (!element) return;

    const navbar = document.querySelector(
      ".top-navbar"
    ) as HTMLElement | null;

    const navbarHeight = navbar?.offsetHeight ?? 75;

    const targetPosition =
      element.getBoundingClientRect().top +
      window.scrollY -
      navbarHeight -
      20;

    window.scrollTo({
      top: targetPosition,
      behavior: "smooth",
    });
  }, [activeCategory]);

  useEffect(() => {
    const stored = localStorage.getItem("favorites");

    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch {
        setFavorites([]);
      }
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("recentlyVisited");

    if (stored) {
      try {
        setRecentlyVisited(JSON.parse(stored));
      } catch {
        setRecentlyVisited([]);
      }
    }
  }, []);

  const addRecentlyVisited = (site: Site) => {
    setRecentlyVisited((prev) => {
      const updated = [
        site,
        ...prev.filter((item) => item.url !== site.url),
      ].slice(0, 8);

      localStorage.setItem(
        "recentlyVisited",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  const toggleFavorite = (url: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(url)
        ? prev.filter((favorite) => favorite !== url)
        : [...prev, url];

      localStorage.setItem(
        "favorites",
        JSON.stringify(updated)
      );

      if (updated.length === 0 && activeCategory === "Favorites") {
        setActiveCategory("All");
      }

      return updated;
    });
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);

      setCopiedUrl(url);

      setTimeout(() => {
        setCopiedUrl(null);
      }, 1500);
    } catch (error) {
      console.error("Failed to copy URL:", error);
    }
  };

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
            ...counts,
            ...(hasFavorites
              ? { Favorites: favoriteSites.length }
              : {}),
          }}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
        />

        <section className="content-area">
          {!loading && !error && recentlyVisited.length > 0 && (
            <section className="recently-visited">
              <div className="recently-visited-header">
                <div className="recently-visited-title">
                  <span>◷</span>
                  <h2>Recently Visited</h2>
                </div>

                <button
                  type="button"
                  className="recently-visited-clear"
                  onClick={() => {
                    setRecentlyVisited([]);
                    localStorage.removeItem("recentlyVisited");
                  }}
                >
                  × Clear
                </button>
              </div>

              <div className="recently-visited-list">
                {recentlyVisited.map((site) => {
                  const link = site.url.startsWith("http")
                    ? site.url
                    : `https://${site.url}`;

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
                        src={
                          site.logo ||
                          `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`
                        }
                        alt=""
                      />

                      <span>{site.name}</span>
                    </a>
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
                Couldn't load {region.name}
              </h2>

              <p>
                We couldn't fetch the sites for this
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
                    const link =
                      site.url.startsWith("http")
                        ? site.url
                        : `https://${site.url}`;

                    const isFav =
                      favorites.includes(site.url);

                    return (
                      <a
                        key={`${site.url}-${category.name}-${index}`}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-card"
                        onClick={() => addRecentlyVisited(site)}
                      >
                        <button
                          type="button"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            toggleFavorite(site.url);
                          }}
                          className={`favorite-button ${isFav ? "is-favorite" : ""
                            }`}
                          aria-label={
                            isFav
                              ? `Remove ${site.name} from favorites`
                              : `Add ${site.name} to favorites`
                          }
                        >
                          {isFav ? "★" : "☆"}
                        </button>

                        <button
                          type="button"
                          className="copy-button"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            copyUrl(link);
                          }}
                          aria-label={`Copy ${site.name} URL`}
                        >
                          {copiedUrl === link ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>

                        <div className="site-logo">
                          <img
                            src={
                              site.logo ||
                              `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`
                            }
                            alt=""
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.src =
                                `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`;
                            }}
                          />
                        </div>

                        <div className="site-name">
                          {site.name}
                        </div>

                        <div className="site-url">
                          ↗ {site.url}
                        </div>
                      </a>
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