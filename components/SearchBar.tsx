export default function SearchBar({
  search,
  setSearch,
  categories,
  activeCategory,
  setActiveCategory,
}: any) {
  return (
    <section className="max-w-5xl mx-auto mt-8 px-4">
      {/* INPUT */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search platforms..."
        className="w-full px-6 py-3 rounded-full bg-[#0f172a] border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
      />

      {/* CATEGORIES */}
      <div className="flex flex-wrap gap-3 mt-4 justify-center">
        {categories.map((cat: string) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              activeCategory === cat
                ? "bg-white text-black"
                : "bg-gray-800 text-white hover:bg-gray-700"
            }`}
          >
            {cat === "Favorites" ? "⭐ Favorites" : cat}
          </button>
        ))}
      </div>
    </section>
  );
}