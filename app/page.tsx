"use client";

import { useEffect, useState } from "react";
import SearchBar from "@/components/SearchBar";
import Link from "next/link";

function Navbar() {
  return (
    <nav className="flex justify-between items-center px-6 py-4 border-b border-gray-800">
      <h1 className="text-lg font-semibold">LetsWatch</h1>
      <div className="flex gap-6">
        <Link href="/" className="hover:text-gray-300">
          Home
        </Link>
        <Link href="/about" className="hover:text-gray-300">
          About
        </Link>
      </div>
    </nav>
  );
}

type Site = {
  name: string;
  url: string;
};

type Category = {
  name: string;
  sites: Site[];
};

export default function Home() {
  const [data, setData] = useState<Category[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/data");
      const json = await res.json();
      setData(json.categories || []);
    };
    load();
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("favorites");
    if (stored) setFavorites(JSON.parse(stored));
  }, []);

  const toggleFavorite = (url: string) => {
    setFavorites((prev) => {
      const updated = prev.includes(url)
        ? prev.filter((f) => f !== url)
        : [...prev, url];

      localStorage.setItem("favorites", JSON.stringify(updated));
      return updated;
    });
  };

  const favoriteSites = data
    .flatMap((c) => c.sites)
    .filter((s) => favorites.includes(s.url));

  const categoriesList = [
    "All",
    "Favorites",
    ...data.map((c) => c.name),
  ];

  const filteredData =
    activeCategory === "All"
      ? data
      : activeCategory === "Favorites"
      ? [
          {
            name: "Favorites",
            sites: favoriteSites,
          },
        ]
      : data.filter((c) => c.name === activeCategory);

  const finalData = filteredData.map((category) => ({
    ...category,
    sites: category.sites.filter((site) =>
      site.name.toLowerCase().includes(search.toLowerCase())
    ),
  }));

  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />

      <section className="text-center mt-10">
        <h1 className="text-4xl font-bold">LetsWatch</h1>
        <p className="text-gray-400">Your Watch Collection</p>
      </section>

      <SearchBar
        search={search}
        setSearch={setSearch}
        categories={categoriesList}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      <section className="max-w-6xl mx-auto mt-10 px-4 pb-16 space-y-14">
        {finalData.map((category) => (
          <div
            key={category.name}
            className="border border-gray-800 rounded-lg p-6 mt-10 hover:border-purple-600 transition-all duration-300"
          >
            <h2 className="text-center mb-6 text-gray-300 tracking-wider">
              {category.name.toUpperCase()}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
              {category.sites.map((site) => {
                const logo = `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`;
                const link = site.url.startsWith("http")
                  ? site.url
                  : `https://${site.url}`;
                const isFav = favorites.includes(site.url);

                return (
                  <a key={site.url} href={link} target="_blank">
                    <div className="relative bg-[#0b1220] p-4 rounded-md text-center border border-gray-700 hover:border-purple-500 transition-all duration-200 hover:shadow-[0_0_15px_rgba(168,85,247,0.35)]">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFavorite(site.url);
                        }}
                        className="absolute -top-2 -right-2 text-yellow-400 text-lg"
                      >
                        {isFav ? "★" : "☆"}
                      </button>

                      {/* ✅ LOGO SIZE UNCHANGED */}
                      <img src={logo} className="w-12 h-12 mx-auto" />

                      <p className="text-xs mt-2">{site.name}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}