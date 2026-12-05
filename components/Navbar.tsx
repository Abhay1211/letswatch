"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme, type ThemeName } from "@/components/ThemeProvider";
import { REGIONS, useRegion } from "@/components/RegionProvider";
import CommandPalette from "@/components/CommandPalette";
import {
  Search,
  Palette,
  ChevronDown,
  Globe,
  Menu,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Category, FavoriteEntry } from "@/types/directory";
import { toCategoryId } from "@/types/directory";

type NavbarProps = {
  data?: Category[];
  favorites?: FavoriteEntry[];
  searchEnabled?: boolean;
  onJumpCategory?: (categoryName: string) => void;
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/request", label: "Request" },
  { href: "/dmca", label: "DMCA" },
] as const;

const THEMES: {
  id: ThemeName;
  name: string;
  color: string;
}[] = [
  { id: "purple-dark", name: "Purple Dark", color: "#8b5cf6" },
  { id: "midnight", name: "Midnight", color: "#38bdf8" },
  { id: "crimson", name: "Crimson", color: "#b91c1c" },
  { id: "synthwave", name: "Synthwave", color: "#ff38b8" },
  { id: "terminal", name: "Terminal", color: "#00ff66" },
];

export default function Navbar({
  data = [],
  favorites = [],
  searchEnabled = true,
  onJumpCategory,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathname = usePathname();
  const router = useRouter();

  const themeRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);

  const { theme, setTheme } = useTheme();
  const { region, setRegion } = useRegion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        searchEnabled &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setRegionOpen(false);
        setThemeOpen(false);
        setMobileMenuOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (event.key === "Escape") {
        setRegionOpen(false);
        setThemeOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [searchEnabled]);

  const handleJumpCategory = useCallback(
    (categoryName: string) => {
      if (onJumpCategory) {
        onJumpCategory(categoryName);
        return;
      }
      router.push(`/#cat-${toCategoryId(categoryName)}`);
    },
    [onJumpCategory, router]
  );

  return (
    <>
      <header className={`top-navbar ${scrolled ? "is-scrolled" : ""}`}>
        <div className="navbar-inner">
          {/* LEFT: Logo + Site Name + Desktop Links */}
          <Link
            href="/"
            className="navbar-logo"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Image
              src="/icon.png"
              alt="LetsWatch"
              width={28}
              height={28}
              priority
              className="navbar-logo-icon"
            />
            <span className="navbar-brand-name">LetsWatch</span>
          </Link>

          <nav className="navbar-links" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`navbar-link ${pathname === item.href ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* RIGHT: Search, Region, Theme, Mobile Hamburger */}
          <div className="navbar-actions">
            {searchEnabled && (
              <button
                type="button"
                className="navbar-search-trigger"
                onClick={() => {
                  setRegionOpen(false);
                  setThemeOpen(false);
                  setMobileMenuOpen(false);
                  setPaletteOpen(true);
                }}
                aria-label="Open command search (Ctrl+K)"
              >
                <Search size={15} aria-hidden="true" />
                <span className="navbar-search-label">Search sites…</span>
                <kbd className="navbar-search-kbd" aria-hidden="true">
                  ⌘K
                </kbd>
              </button>
            )}

            {/* REGION SELECT (>= 768px) */}
            <div ref={regionRef} className="country-wrapper">
              <button
                type="button"
                className="pill country-button"
                onClick={() => {
                  setRegionOpen((prev) => !prev);
                  setThemeOpen(false);
                }}
                aria-expanded={regionOpen}
                aria-haspopup="menu"
                aria-label={`Region: ${region.name}`}
              >
                {region.id === "ku" ? (
                  <Globe size={15} aria-hidden="true" />
                ) : (
                  <span className={`fi fi-${region.id}`} aria-hidden="true" />
                )}
                <span className="country-name">{region.name}</span>
                <ChevronDown
                  size={13}
                  className={regionOpen ? "chevron-open" : ""}
                  aria-hidden="true"
                />
              </button>

              {regionOpen && (
                <div className="dropdown-menu country-menu" role="menu">
                  {REGIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`dropdown-option ${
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
                        <Globe size={15} aria-hidden="true" />
                      ) : (
                        <span className={`fi fi-${item.id}`} aria-hidden="true" />
                      )}
                      <span>{item.name}</span>
                      {region.id === item.id && (
                        <span className="dropdown-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* THEME SWITCHER */}
            <div ref={themeRef} className="theme-wrapper">
              <button
                type="button"
                className="pill theme-button"
                onClick={() => {
                  setThemeOpen((prev) => !prev);
                  setRegionOpen(false);
                }}
                aria-expanded={themeOpen}
                aria-haspopup="menu"
                aria-label="Select theme"
              >
                <Palette size={15} aria-hidden="true" />
                <span className="theme-label">Theme</span>
                <ChevronDown
                  size={13}
                  className={themeOpen ? "chevron-open" : ""}
                  aria-hidden="true"
                />
              </button>

              {themeOpen && (
                <div className="dropdown-menu theme-menu" role="menu">
                  {THEMES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`dropdown-option ${
                        theme === item.id ? "is-active" : ""
                      }`}
                      onClick={() => {
                        setTheme(item.id);
                        setThemeOpen(false);
                      }}
                      role="menuitemradio"
                      aria-checked={theme === item.id}
                    >
                      <span
                        className="theme-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                      {theme === item.id && (
                        <span className="dropdown-check">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* HAMBURGER (< 768px) */}
            <button
              type="button"
              className="pill mobile-menu-button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setRegionOpen(false);
                setThemeOpen(false);
              }}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            >
              {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* MOBILE MENU PANEL (< 768px) */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-panel"
            className="mobile-nav-panel"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-nav-link ${
                  pathname === item.href ? "active" : ""
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {searchEnabled && (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          data={data}
          favorites={favorites}
          onJumpCategory={handleJumpCategory}
        />
      )}
    </>
  );
}
