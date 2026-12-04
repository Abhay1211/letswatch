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
  LayoutGrid,
} from "lucide-react";

type SidebarProps = {
  categories: string[];
  counts: Record<string, number>;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
};

const categoryIcons: Record<string, typeof Film> = {
  All: LayoutGrid,
  Favorites: Star,
  "Movies & Shows": Film,
  Anime: Tv,
  Manga: BookOpen,
  "Live TV & Sports": Radio,
  Paid: CreditCard,
  Apps: Smartphone,
};

export default function Sidebar({
  categories,
  counts,
  activeCategory,
  setActiveCategory,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Category navigation">
      <div className="sidebar-section">
        <p className="sidebar-heading">CATEGORIES</p>

        {categories.map((category) => {
          const Icon = categoryIcons[category] ?? Compass;
          const isActive = activeCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`sidebar-item ${isActive ? "active" : ""}`}
              aria-current={isActive ? "true" : undefined}
            >
              <Icon size={16} aria-hidden="true" />

              <span>{category}</span>

              <span className="sidebar-count">{counts[category] ?? 0}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
