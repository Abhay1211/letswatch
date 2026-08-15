"use client";

import {
  Star,
  Film,
  Tv,
  BookOpen,
  Radio,
  CreditCard,
  Smartphone,
} from "lucide-react";

type SidebarProps = {
  categories: string[];
  counts: Record<string, number>;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
};

const categoryIcons = {
  Favorites: Star,
  "Movies & Shows": Film,
  Anime: Tv,
  Manga: BookOpen,
  "Live TV & Sports": Radio,
  Paid: CreditCard,
  Apps: Smartphone,
} as const;

export default function Sidebar({
  categories,
  counts,
  activeCategory,
  setActiveCategory,
}: SidebarProps) {
  const handleCategoryClick = (category: string) => {
    setActiveCategory(category);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <p className="sidebar-heading">CATEGORIES</p>

        {categories
          .filter((category) => category !== "All")
          .map((category) => {
            const Icon =
              categoryIcons[category as keyof typeof categoryIcons];

            return (
              <button
                key={category}
                onClick={() => handleCategoryClick(category)}
                className={`sidebar-item ${activeCategory === category ? "active" : ""
                  }`}
              >
                {Icon && <Icon size={17} />}

                <span>{category}</span>

                <span className="sidebar-count">
                  {counts[category] ?? 0}
                </span>
              </button>
            );
          })}
      </div>

      <div className="sidebar-section join-section">
        <p className="sidebar-heading">JOIN US</p>

        <a
          href="https://discord.com"
          target="_blank"
          rel="noopener noreferrer"
          className="community-link"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M19.54 5.36A16.74 16.74 0 0 0 15.42 4l-.5 1.02a15.42 15.42 0 0 0-5.84 0L8.58 4a16.8 16.8 0 0 0-4.13 1.36C1.84 9.3 1.13 13.13 1.48 16.91a16.86 16.86 0 0 0 5.07 2.56l1.23-1.67c-.68-.25-1.32-.56-1.92-.92l.47-.36c3.7 1.72 7.71 1.72 11.37 0 .15.12.31.24.47.36-.6.36-1.24.67-1.92.92l1.23 1.67a16.8 16.8 0 0 0 5.07-2.56c.41-4.38-.7-8.17-3.01-11.55ZM8.68 14.87c-1.1 0-2-1.02-2-2.28s.88-2.29 2-2.29 2 .99 2 2.29-.9 2.28-2 2.28Zm6.64 0c-1.1 0-2-1.02-2-2.28s.88-2.29 2-2.29 2 .99 2 2.29-.9 2.28-2 2.28Z" />
          </svg>

          <span>Discord</span>
        </a>
      </div>
    </aside>
  );
}