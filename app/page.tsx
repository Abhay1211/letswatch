"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import SearchBar from "@/components/SearchBar";

type Item = {
  id: number;
  name: string;
  logo: string;
  url: string;
  category: string;
};

// ✅ Fetch + flatten REAL data
const fetchData = async (): Promise<Item[]> => {
  try {
    const res = await fetch("/api/data");
    const data = await res.json();

    let id = 0;

    return data.categories.flatMap((cat: any) =>
      cat.sites.map((site: any) => ({
        id: id++,
        name: site.name || "Unknown",
        logo: `https://www.google.com/s2/favicons?sz=128&domain=${site.url.replace(
          /^https?:\/\//,
          ""
        )}`,
        url: site.url.startsWith("http")
          ? site.url
          : `https://${site.url}`,
        category: cat.name || "Other",
      }))
    );
  } catch (err) {
    console.error("Failed to fetch data:", err);
    return [];
  }
};

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const load = async () => {
      const flat = await fetchData();

      setItems(flat);

      const unique = [
        "All",
        ...Array.from(new Set(flat.map((i) => i.category))),
      ];

      setCategories(unique);
    };

    load();
  }, []);

  const filtered = items.filter((item) => {
    const matchSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory =
      activeCategory === "All" || item.category === activeCategory;

    return matchSearch && matchCategory;
  });

  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="text-center mt-12 px-4">
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent">
          LetsWatch
        </h1>
      </section>

      {/* Search + Categories */}
      <SearchBar
        search={search}
        setSearch={setSearch}
        categories={categories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      {/* Grid */}
      <section className="max-w-7xl mx-auto mt-10 px-4 pb-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group border border-gray-800 rounded-xl p-4 flex items-center justify-center 
              bg-gradient-to-b from-gray-900 to-black
              hover:scale-105 hover:border-gray-500 
              hover:shadow-[0_0_20px_rgba(255,255,255,0.15)]
              transition duration-200"
            >
              <img
                src={item.logo}
                alt={item.name}
                className="object-contain max-h-16"
                onError={(e: any) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = "none";
                }}
              />
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}