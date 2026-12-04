"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme, type ThemeName } from "@/components/ThemeProvider";
import { REGIONS, useRegion } from "@/components/RegionProvider";
import {
  Search,
  Palette,
  ChevronDown,
  Globe,
  Menu,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Category, Site } from "@/types/directory";
import { getExternalSiteUrl, getFaviconUrl } from "@/lib/url";
import { addRecentlyVisitedSite } from "@/lib/storage";

type NavbarProps = {
  search: string;
  setSearch: (value: string) => void;
  data: Category[];
  favorites: string[];
  searchEnabled?: boolean;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

type SearchResultItem = Site & {
  category: string;
  isFavorite: boolean;
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/request", label: "Request" },
  { href: "/dmca", label: "DMCA" },
] as const;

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

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName;
  return (
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT" ||
    target.isContentEditable
  );
}

export default function Navbar({
  search,
  setSearch,
  data,
  favorites,
  searchEnabled = true,
}: NavbarProps) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const pathname = usePathname();

  const themeRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const searchTriggerInputRef = useRef<HTMLInputElement>(null);
  const searchModalRef = useRef<HTMLDivElement>(null);
  const searchModalInputRef = useRef<HTMLInputElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const activeOptionRef = useRef<HTMLAnchorElement>(null);

  const { theme, setTheme } = useTheme();
  const { region, setRegion } = useRegion();

  const normalizedQuery = search.trim().toLowerCase();

  const favoriteSites = useMemo<SearchResultItem[]>(
    () =>
      data
        .flatMap((category) =>
          category.sites.map((site) => ({
            ...site,
            category: category.name,
            isFavorite: true,
          }))
        )
        .filter(
          (site) =>
            favorites.includes(site.url) &&
            (!normalizedQuery ||
              site.name.toLowerCase().includes(normalizedQuery))
        )
        .slice(0, 5),
    [data, favorites, normalizedQuery]
  );

  const filteredSites = useMemo<SearchResultItem[]>(
    () =>
      data
        .flatMap((category) =>
          category.sites.map((site) => ({
            ...site,
            category: category.name,
            isFavorite: false,
          }))
        )
        .filter(
          (site) =>
            !favorites.includes(site.url) &&
            site.name.toLowerCase().includes(normalizedQuery)
        )
        .slice(0, 20),
    [data, favorites, normalizedQuery]
  );

  const visibleResults = useMemo(
    () => [...favoriteSites, ...filteredSites],
    [favoriteSites, filteredSites]
  );

  const safeActiveIndex =
    visibleResults.length === 0
      ? -1
      : Math.min(activeIndex, visibleResults.length - 1);

  const restorePreviousFocus = useCallback(() => {
    const target = previousFocusRef.current;
    previousFocusRef.current = null;
    if (target && target.isConnected) {
      requestAnimationFrame(() => {
        target.focus();
      });
    }
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setActiveIndex(0);
    restorePreviousFocus();
  }, [restorePreviousFocus]);

  const openSearch = useCallback(() => {
    if (!searchEnabled) {
      return;
    }
    if (!searchOpen && document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    setRegionOpen(false);
    setThemeOpen(false);
    setMobileMenuOpen(false);
    setActiveIndex(0);
    setSearchOpen(true);
  }, [searchEnabled, searchOpen]);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    restorePreviousFocus();
  }, [restorePreviousFocus]);

  const toggleMobileMenu = useCallback(() => {
    if (mobileMenuOpen) {
      closeMobileMenu();
      return;
    }
    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    setSearchOpen(false);
    setRegionOpen(false);
    setThemeOpen(false);
    setMobileMenuOpen(true);
  }, [mobileMenuOpen, closeMobileMenu]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (regionRef.current && !regionRef.current.contains(target)) {
        setRegionOpen(false);
      }

      if (themeRef.current && !themeRef.current.contains(target)) {
        setThemeOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        searchEnabled &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        if (searchOpen) {
          closeSearch();
        } else {
          openSearch();
        }
        return;
      }

      if (
        searchEnabled &&
        event.key === "/" &&
        !searchOpen &&
        !mobileMenuOpen &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault();
        openSearch();
        return;
      }

      if (event.key === "Escape") {
        if (searchOpen) {
          event.preventDefault();
          closeSearch();
        } else if (mobileMenuOpen) {
          event.preventDefault();
          closeMobileMenu();
        } else if (regionOpen) {
          setRegionOpen(false);
        } else if (themeOpen) {
          setThemeOpen(false);
        }
        return;
      }

      if (event.key === "Tab" && (searchOpen || mobileMenuOpen)) {
        const container = searchOpen
          ? searchModalRef.current
          : mobileDrawerRef.current;
        const focusables = getFocusableElements(container);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (!container?.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }

        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      document.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [
    searchEnabled,
    searchOpen,
    mobileMenuOpen,
    regionOpen,
    themeOpen,
    openSearch,
    closeSearch,
    closeMobileMenu,
  ]);

  useEffect(() => {
    if (searchOpen) {
      searchModalInputRef.current?.focus();
    } else if (mobileMenuOpen) {
      const focusables = getFocusableElements(mobileDrawerRef.current);
      focusables[0]?.focus();
    }
  }, [searchOpen, mobileMenuOpen]);

  useEffect(() => {
    if (searchOpen || mobileMenuOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [searchOpen, mobileMenuOpen]);

  useEffect(() => {
    if (searchOpen && safeActiveIndex >= 0) {
      activeOptionRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [searchOpen, safeActiveIndex]);

  const handleModalInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (visibleResults.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % visibleResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? visibleResults.length - 1 : prev - 1
      );
    } else if (event.key === "Enter" && safeActiveIndex >= 0) {
      event.preventDefault();
      const selected = visibleResults[safeActiveIndex];
      if (selected) {
        addRecentlyVisitedSite({
          name: selected.name,
          url: selected.url,
          logo: selected.logo,
        });
        window.open(
          getExternalSiteUrl(selected.url),
          "_blank",
          "noopener,noreferrer"
        );
        closeSearch();
      }
    }
  };

  return (
    <>
      <nav className="top-navbar" aria-label="Primary navigation">
        <div className="navbar-inner">
          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className="mobile-menu-button"
            onClick={toggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          {/* LOGO */}
          <Link href="/" className="navbar-logo">
            <Image
              src="/logo.png"
              alt="LetsWatch"
              width={170}
              height={48}
              priority
              className="navbar-logo-image"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="navbar-links">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`navbar-link ${pathname === item.href ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* RIGHT SIDE */}
          <div className="navbar-actions">
            {/* SEARCH */}
            {searchEnabled && (
              <div className="navbar-search" onClick={openSearch}>
                <Search size={15} aria-hidden="true" />

                <input
                  ref={searchTriggerInputRef}
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setActiveIndex(0);
                  }}
                  onFocus={openSearch}
                  placeholder="Search sites..."
                  aria-label="Search streaming sites"
                />

                <kbd className="search-shortcut" aria-hidden="true">
                  ⌘K
                </kbd>
              </div>
            )}

            {/* COUNTRY */}
            <div ref={regionRef} className="country-wrapper">
              <button
                type="button"
                className="country-button"
                onClick={() => {
                  setRegionOpen((prev) => !prev);
                  setThemeOpen(false);
                }}
                aria-expanded={regionOpen}
                aria-haspopup="menu"
                aria-label={`Region: ${region.name}`}
              >
                {region.id === "ku" ? (
                  <Globe size={16} aria-hidden="true" />
                ) : (
                  <span className={`fi fi-${region.id}`} aria-hidden="true" />
                )}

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
                      className={`country-option ${
                        region.id === item.id ? "is-active" : ""
                      }`}
                      onClick={() => {
                        setRegion(item.id);
                        setRegionOpen(false);
                      }}
                      role="menuitemradio"
                      aria-checked={region.id === item.id}
                    >
                      {item.id === "ku" ? (
                        <Globe size={16} aria-hidden="true" />
                      ) : (
                        <span className={`fi fi-${item.id}`} aria-hidden="true" />
                      )}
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
            <div ref={themeRef} className="theme-wrapper">
              <button
                type="button"
                className="theme-button"
                onClick={() => {
                  setThemeOpen((prev) => !prev);
                  setRegionOpen(false);
                }}
                aria-expanded={themeOpen}
                aria-haspopup="menu"
                aria-label="Select theme"
              >
                <Palette size={16} aria-hidden="true" />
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
                      role="menuitemradio"
                      aria-checked={theme === item.id}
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

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div
          className="mobile-drawer-overlay"
          onClick={closeMobileMenu}
        >
          <div
            ref={mobileDrawerRef}
            id="mobile-nav-drawer"
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mobile-drawer-section">
              <p className="mobile-drawer-heading">NAVIGATION</p>
              <div className="mobile-drawer-links">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mobile-drawer-link ${
                      pathname === item.href ? "active" : ""
                    }`}
                    onClick={closeMobileMenu}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="mobile-drawer-section">
              <p className="mobile-drawer-heading">REGION</p>
              <div className="mobile-drawer-grid">
                {REGIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`mobile-drawer-chip ${
                      region.id === item.id ? "active" : ""
                    }`}
                    onClick={() => {
                      setRegion(item.id);
                      closeMobileMenu();
                    }}
                  >
                    {item.id === "ku" ? (
                      <Globe size={14} aria-hidden="true" />
                    ) : (
                      <span className={`fi fi-${item.id}`} aria-hidden="true" />
                    )}
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mobile-drawer-section">
              <p className="mobile-drawer-heading">THEME</p>
              <div className="mobile-drawer-grid">
                {themes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`mobile-drawer-chip ${
                      theme === item.id ? "active" : ""
                    }`}
                    onClick={() => {
                      setTheme(item.id);
                      closeMobileMenu();
                    }}
                  >
                    <span
                      className="theme-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SEARCH MODAL */}
      {searchEnabled && searchOpen && (
        <div className="search-overlay" onClick={closeSearch}>
          <div
            ref={searchModalRef}
            className="search-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Search streaming sites"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="search-modal-header">
              <Search size={18} aria-hidden="true" />

              <input
                ref={searchModalInputRef}
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleModalInputKeyDown}
                placeholder="Search sites, categories, regions..."
                aria-label="Filter streaming sites"
                aria-controls="search-results-listbox"
                aria-activedescendant={
                  safeActiveIndex >= 0
                    ? `search-option-${safeActiveIndex}`
                    : undefined
                }
              />

              <button
                type="button"
                className="search-close"
                onClick={closeSearch}
                aria-label="Close search"
              >
                ESC
              </button>
            </div>

            <div
              id="search-results-listbox"
              className="search-modal-content"
              role="listbox"
              aria-label="Search results"
            >
              {/* FAVORITES */}
              {favoriteSites.length > 0 && (
                <>
                  <div className="search-section-title">YOUR FAVORITES</div>

                  <div className="search-favorite">
                    {favoriteSites.map((site, idx) => {
                      const link = getExternalSiteUrl(site.url);
                      const isSelected = idx === safeActiveIndex;

                      return (
                        <a
                          key={`fav-${site.url}-${site.category}`}
                          id={`search-option-${idx}`}
                          ref={isSelected ? activeOptionRef : undefined}
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="option"
                          aria-selected={isSelected}
                          className={`search-favorite-item ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            addRecentlyVisitedSite({
                              name: site.name,
                              url: site.url,
                              logo: site.logo,
                            });
                            closeSearch();
                          }}
                        >
                          <div className="search-result-logo">
                            <img
                              src={site.logo || getFaviconUrl(site.url)}
                              alt=""
                              width={28}
                              height={28}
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

                          <span
                            className="search-favorite-star"
                            aria-hidden="true"
                          >
                            ★
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}

              {/* SITES */}
              {filteredSites.length > 0 && (
                <>
                  <div className="search-section-title">SITES</div>

                  <div className="search-results">
                    {filteredSites.map((site, idx) => {
                      const globalIdx = favoriteSites.length + idx;
                      const link = getExternalSiteUrl(site.url);
                      const isSelected = globalIdx === safeActiveIndex;

                      return (
                        <a
                          key={`site-${site.url}-${site.category}-${idx}`}
                          id={`search-option-${globalIdx}`}
                          ref={isSelected ? activeOptionRef : undefined}
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="option"
                          aria-selected={isSelected}
                          className={`search-result ${
                            isSelected ? "is-selected" : ""
                          }`}
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          onClick={() => {
                            addRecentlyVisitedSite({
                              name: site.name,
                              url: site.url,
                              logo: site.logo,
                            });
                            closeSearch();
                          }}
                        >
                          <div className="search-result-logo">
                            <img
                              src={site.logo || getFaviconUrl(site.url)}
                              alt=""
                              width={28}
                              height={28}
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

                          <span className="search-result-arrow" aria-hidden="true">
                            ↗
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </>
              )}

              {visibleResults.length === 0 && (
                <div className="search-empty">
                  {normalizedQuery
                    ? `No sites found for "${search.trim()}".`
                    : "No sites available."}
                </div>
              )}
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
