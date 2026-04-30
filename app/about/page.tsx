  "use client";

  import { GitBranch } from "lucide-react";

  export default function AboutPage() {
    return (
      <main className="bg-black text-white min-h-screen px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">

          {/* TITLE */}
          <h1 style={{ fontSize: "90px", lineHeight: "0.9", fontWeight: 800 }}>
            About LetsWatch
          </h1>
          <p className="text-gray-400 mt-4 mb-24 text-lg">
            The Story Behind The List 💜
          </p>

          {/* ================= MISSION BLOCK ================= */}
          <div className="mt-4 mb-24"> {/* 👈 BIG GAP FROM TITLE */}

            <div className="border border-gray-800 rounded-2xl p-10 bg-[#0a0a0a]">
              <h2 className="text-3xl md:text-5xl font-bold mb-8 tracking-wide bg-gradient-to-r from-purple-400 via-pink-500 to-purple-400 bg-clip-text text-transparent animate-fadeInUp">
  OUR MISSION
</h2>

              <p className="text-gray-400 leading-7 max-w-3xl mx-auto">
                LetsWatch is your ultimate hub for discovering streaming platforms across movies, anime, manga, and more.
                <br /><br />
                Instead of jumping across multiple sites, everything is organized into one clean and simple interface.
                <br /><br />
                Our goal is to make entertainment discovery fast, simple, and accessible.
              </p>
            </div>

          </div>

          {/* ================= DEV BLOCK ================= */}
          <div className="mb-10"> {/* 👈 separate block */}

            <div className="border border-gray-800 rounded-2xl p-10 bg-[#0a0a0a] font-[var(--font-josefin)]">

              <h2 className="text-white mb-8 tracking-wider text-lg">
                ── THE DEV ──
              </h2>

              <div className="bg-[#0b0b0b] border border-gray-800 rounded-xl p-10 text-center hover:border-gray-600 transition-all duration-200">

                {/* PROFILE IMAGE */}
                <img
                  src="https://github.com/Abhay1211.png"
                  alt="Abhay Raghav"
                  className="w-40 h-40 mx-auto rounded-full border-2 border-gray-700 mb-6"
                />

                {/* NAME */}
                <h3 className="text-2xl font-semibold">
                  Abhay Raghav
                </h3>

                {/* ROLE */}
                <p className="text-gray-400 text-sm mb-2">
                  FOUNDER & MAINTAINER
                </p>

                {/* DESC */}
                <p className="text-gray-400 text-sm mb-6">
                  Building LetsWatch to simplify how people discover entertainment.
                </p>

                {/* GITHUB */}
                <a
                  href="https://github.com/Abhay1211"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-center text-gray-400 hover:text-white transition"
                >
                  <GitBranch size={36} />
                </a>

              </div>

            </div>

          </div>

        </div>
      </main>
    );
  }