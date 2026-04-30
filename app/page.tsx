"use client";

import { useEffect, useState } from "react";
import SearchBar from "@/components/SearchBar";
import Link from "next/link";
import Navbar from "@/components/Navbar";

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
    <main className="min-h-screen text-white bg-black bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_60%)]">
      <Navbar />

      <section className="text-center mt-10">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          <span className="text-gray-400">L</span>etsWatch
        </h1>
        <p className="text-gray-400">Your All in one place for ENTERTAINMENT</p>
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
            className="bg-white/5 border border-white/5 shadow-[0_0_40px_rgba(255,255,255,0.03)] backdrop-blur-md rounded-xl p-6 mt-10"
          >
            <h2 className="text-center mb-6 text-gray-400 tracking-widest text-sm tracking-wider">
              {category.name.toUpperCase()}
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {category.sites.map((site) => {
                const logo = `https://www.google.com/s2/favicons?sz=128&domain=${site.url}`;
                const link = site.url.startsWith("http")
                  ? site.url
                  : `https://${site.url}`;
                const isFav = favorites.includes(site.url);

                return (
                  <a key={site.url} href={link} target="_blank" className="block">
                    <div className="group relative bg-gradient-to-b from-white/10 to-transparent px-4 py-5 rounded-xl text-center border border-white/5 backdrop-blur-md hover:bg-white/10 hover:border-white/20 hover:shadow-[0_10px_30px_rgba(255,255,255,0.08)] hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300">
                      
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          toggleFavorite(site.url);
                        }}
                        className={`absolute top-1 right-1 text-white/70 hover:text-white text-lg 
                        transition-all duration-200 scale-75 
                        ${isFav 
                          ? "opacity-100 scale-100" 
                          : "opacity-0 group-hover:opacity-100 group-hover:scale-100"
                        }`}
                      >
                        {isFav ? "★" : "☆"}
                      </button>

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