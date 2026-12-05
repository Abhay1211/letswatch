"use client";

import {
  Star,
  Film,
  Tv,
  BookOpen,
  Radio,
  CreditCard,
  Smartphone,
  Compass,
} from "lucide-react";

type SidebarProps = {
  categories: string[];
  counts: Record<string, number>;
  hasFavorites: boolean;
  favoritesCount: number;
  activeSection: string;
  onSelectSection: (sectionKey: string) => void;
};

const categoryIcons: Record<string, typeof Film> = {
  Favorites: Star,
  "Movies & Shows": Film,
  Anime: Tv,
  Manga: BookOpen,
  "Live TV & Sports": Radio,
  "Paid Services": CreditCard,
  Paid: CreditCard,
  Apps: Smartphone,
};

export default function Sidebar({
  categories,
  counts,
  hasFavorites,
  favoritesCount,
  activeSection,
  onSelectSection,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Category navigation">
      <p className="sidebar-heading">Categories</p>

      <div className="sidebar-list">
        {hasFavorites && (
          <button
            type="button"
            onClick={() => onSelectSection("Favorites")}
            className={`sidebar-item ${
              activeSection === "Favorites" ? "active" : ""
            }`}
            aria-current={activeSection === "Favorites" ? "true" : undefined}
          >
            <Star
              size={15}
              fill="currentColor"
              className="sidebar-fav-icon"
              aria-hidden="true"
            />
            <span className="sidebar-label">Favorites</span>
            <span className="sidebar-count">{favoritesCount}</span>
          </button>
        )}

        {categories.map((category) => {
          const Icon = categoryIcons[category] ?? Compass;
          const isActive = activeSection === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectSection(category)}
              className={`sidebar-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "true" : undefined}
            >
              <Icon size={15} aria-hidden="true" />
              <span className="sidebar-label">{category}</span>
              <span className="sidebar-count">{counts[category] ?? 0}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
