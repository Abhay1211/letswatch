type SearchBarProps = {
  search: string;
  setSearch: (value: string) => void;
  categories: string[];
  activeCategory: string;
  setActiveCategory: (category: string) => void;
};

export default function SearchBar({
  search,
  setSearch,
  categories,
  activeCategory,
  setActiveCategory,
}: SearchBarProps) {
  return (
    <section className="max-w-5xl mx-auto mt-8 px-4">
      {/* INPUT */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search platforms..."
        className="w-full px-6 py-4 rounded-full bg-white/5 border border-white/10 text-white backdrop-blur-md"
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
                : "bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10"
            }`}
          >
            {cat === "Favorites" ? "⭐ Favorites" : cat}
          </button>
        ))}
      </div>
    </section>
  );
}