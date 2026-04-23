"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <header className="w-full border-b border-gray-800 px-6 py-4 flex items-center justify-between">
      <Link href="/" className="text-lg font-semibold text-white">
        LetsWatch
      </Link>

      <div className="flex items-center gap-6">
        <Link href="/" className="text-gray-300 hover:text-white transition">
          Home
        </Link>

        <Link href="/about" className="text-gray-300 hover:text-white transition">
          About
        </Link>

        <button
          onClick={() => window.open("https://buymeacoffee.com/", "_blank")}
          className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-300 transition"
        >
          Support
        </button>
      </div>
    </header>
  );
}