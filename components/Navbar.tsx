"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme, type ThemeName } from "@/components/ThemeProvider";
import { REGIONS, useRegion } from "@/components/RegionProvider";
import {
  Search,
  Palette,
  ChevronDown,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type NavbarProps = {
  search: string;
  setSearch: (value: string) => void;
  data: Category[];
  favorites: string[];
};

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
const themes: {
  id: ThemeName;
  name: string;
  color: string;
}[] = [
    {
      id: "purple",
      name: "Purple Dark",
      color: "#a855f7",
    },
    {
      id: "midnight",
      name: "Midnight",
      color: "#28a9e5",
    },
    {
      id: "crimson",
      name: "Crimson",
      color: "#ef4444",
    },
    {
      id: "synthwave",
      name: "Synthwave",
      color: "#ec4899",
    },
    {
      id: "terminal",
      name: "Terminal",
      color: "#22c55e",
    },
  ];

export default function Navbar({
  search,
  setSearch,
  data,
  favorites,
}: NavbarProps) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const pathname = usePathname();

  const themeRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);

  const { theme, setTheme } = useTheme();
  const { region, setRegion } = useRegion();

  const favoriteSites = data
    .flatMap((category) =>
      category.sites.map((site) => ({
        ...site,
        category: category.name,
      }))
    )
    .filter((site) => favorites.includes(site.url));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        regionRef.current &&
        !regionRef.current.contains(target)
      ) {
        setRegionOpen(false);
      }

      if (
        themeRef.current &&
        !themeRef.current.contains(target)
      ) {
        setThemeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  return (
    <>
      <nav className="top-navbar">
        <div className="navbar-inner">

          {/* LOGO */}
          <Link href="/" className="navbar-logo">
            <img
              src="/logo.png"
              alt="LetsWatch"
              className="navbar-logo-image"
            />
          </Link>

          {/* NAVIGATION */}
          <div className="navbar-links">
            <Link
              href="/"
              className={`navbar-link ${pathname === "/" ? "active" : ""}`}
            >
              Home
            </Link>

            <Link
              href="/about"
              className={`navbar-link ${pathname === "/about" ? "active" : ""}`}
            >
              About
            </Link>

            <Link
              href="/request"
              className={`navbar-link ${pathname === "/request" ? "active" : ""}`}
            >
              Request
            </Link>

            <Link
              href="/dmca"
              className={`navbar-link ${pathname === "/dmca" ? "active" : ""}`}
            >
              DMCA
            </Link>
          </div>

          {/* RIGHT SIDE */}
          <div className="navbar-actions">

            {/* SEARCH */}
            <div
              className="navbar-search"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={16} />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search sites..."
              />
            </div>

            {/* COUNTRY */}
            <div
              ref={regionRef}
              className="country-wrapper"
            >
              <button
                type="button"
                className="country-button"
                onClick={() => {
                  setRegionOpen((prev) => !prev);
                  setThemeOpen(false);
                }}
                aria-expanded={regionOpen}
                aria-haspopup="menu"
              >
                <span
                  className={`fi fi-${region.id === "kr" ? "kr" : region.id}`}
                  aria-hidden="true"
                />

                <span>{region.name}</span>
                <ChevronDown
                  size={14}
                  className={regionOpen ? "country-chevron-open" : ""}
                />
              </button>

              {regionOpen && (
                <div className="country-menu" role="menu">
                  {REGIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`country-option ${region.id === item.id ? "is-active" : ""
                        }`}
                      onClick={() => {
                        setRegion(item.id);
                        setRegionOpen(false);
                      }}
                      role="menuitem"
                    >
                      <span
                        className={`fi fi-${item.id === "kr" ? "kr" : item.id}`}
                        aria-hidden="true"
                      />
                      <span>{item.name}</span>

                      {region.id === item.id && (
                        <span className="country-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* THEME */}
            <div
              ref={themeRef}
              className="theme-wrapper"
            >
              <button
                type="button"
                className="theme-button"
                onClick={() => {
                  setThemeOpen((prev) => !prev);
                  setRegionOpen(false);
                }}
                aria-expanded={themeOpen}
                aria-haspopup="menu"
              >
                <Palette size={16} />
                <span>Theme</span>
                <ChevronDown
                  size={14}
                  className={themeOpen ? "theme-chevron-open" : ""}
                />
              </button>

              {themeOpen && (
                <div className="theme-menu" role="menu">
                  {themes.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="theme-option"
                      onClick={() => {
                        setTheme(item.id);
                        setThemeOpen(false);
                      }}
                      role="menuitem"
                    >
                      <span
                        className="theme-dot"
                        style={{
                          backgroundColor: item.color,
                        }}
                      />

                      <span>{item.name}</span>

                      {theme === item.id && (
                        <span className="theme-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {searchOpen && (
        <div
          className="search-overlay"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="search-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="search-modal-header">
              <Search size={18} />

              <input
                autoFocus
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search sites, categories, regions..."
              />

              <button
                type="button"
                className="search-close"
                onClick={() => setSearchOpen(false)}
              >
                ESC
              </button>
            </div>

            <div className="search-modal-content">

              {/* FAVORITES */}
              {favoriteSites.length > 0 && (
                <>
                  <div className="search-section-title">
                    YOUR FAVORITES
                  </div>

                  <div className="search-favorite">
                    {favoriteSites.slice(0, 5).map((site) => {
                      const link = site.url.startsWith("http")
                        ? site.url
                        : `https://${site.url}`;

                      return (
                        <a
                          key={site.url}
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="search-favorite-item"
                          onClick={() => setSearchOpen(false)}
                        >
                          <div className="search-result-logo">
                            <img
                              src={
                                site.logo ||
                                `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`
                              }
                              alt=""
                              loading="lazy"
                            />
                          </div>

                          <div className="search-result-info">
                            <div className="search-result-name">
                              {site.name}
                            </div>

                            <div className="search-result-category">
                              {site.category}
                            </div>
                          </div>

                          <span className="search-favorite-star">
                            ★
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}

              {/* SITES */}
              <div className="search-section-title">
                SITES
              </div>

              <div className="search-results">
                {data
                  .flatMap((category) =>
                    category.sites.map((site) => ({
                      ...site,
                      category: category.name,
                    }))
                  )
                  .filter(
                    (site) =>
                      !favorites.includes(site.url) &&
                      site.name
                        .toLowerCase()
                        .includes(search.trim().toLowerCase())
                  )
                  .slice(0, 20)
                  .map((site) => {
                    const link = site.url.startsWith("http")
                      ? site.url
                      : `https://${site.url}`;

                    return (
                      <a
                        key={site.url}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="search-result"
                        onClick={() => setSearchOpen(false)}
                      >
                        <div className="search-result-logo">
                          <img
                            src={
                              site.logo ||
                              `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`
                            }
                            alt=""
                            loading="lazy"
                          />
                        </div>

                        <div className="search-result-info">
                          <div className="search-result-name">
                            {site.name}
                          </div>

                          <div className="search-result-category">
                            {site.category}
                          </div>
                        </div>

                        <span className="search-result-arrow">
                          ↗
                        </span>
                      </a>
                    );
                  })}

                {search.trim() &&
                  data
                    .flatMap((category) => category.sites)
                    .filter((site) =>
                      site.name
                        .toLowerCase()
                        .includes(search.trim().toLowerCase())
                    ).length === 0 && (
                    <div className="search-empty">
                      No sites found.
                    </div>
                  )}
              </div>
            </div>

            <div className="search-modal-footer">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>ESC close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}