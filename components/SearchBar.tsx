type Props = {
  search: string;
  setSearch: (val: string) => void;
  categories: string[];
  activeCategory: string;
  setActiveCategory: (val: string) => void;
};

export default function SearchBar({
  search,
  setSearch,
  categories,
  activeCategory,
  setActiveCategory,
}: Props) {
  return (
    <section className="max-w-5xl mx-auto mt-8 px-4">
      {/* Input */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search platforms..."
        className="w-full bg-gray-900 border border-gray-700 rounded-full px-6 py-3 outline-none 
        focus:border-gray-500 focus:ring-1 focus:ring-gray-500 transition"
      />

      {/* Categories */}
      <div className="flex flex-wrap gap-3 mt-4">
        {categories.map((cat) => (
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