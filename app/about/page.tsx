"use client";

import { Code } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="bg-black text-white min-h-screen px-6 py-28">
      <div className="max-w-5xl mx-auto text-center">

        {/* TITLE */}
        <h1 className="text-5xl md:text-7xl font-extrabold">
          About LetsWatch
        </h1>

        <p className="text-gray-400 mt-4 mb-20">
          The Story Behind The List 💜
        </p>

        {/* ================= MISSION ================= */}

        <h2 className="text-lg tracking-widest text-white mt-16 mb-6 text-center">
          ── OUR MISSION ──
        </h2>

        <div className="border border-white/10 rounded-2xl px-10 py-12 bg-white/5 backdrop-blur-md">
          <p className="text-gray-400 leading-7 max-w-3xl mx-auto">
            LetsWatch is your ultimate hub for discovering streaming platforms
            across movies, anime, manga, and more.
            <br /><br />
            Instead of jumping across multiple sites, everything is organized
            into one clean and simple interface.
            <br /><br />
            Our goal is to make entertainment discovery fast, simple, and accessible.
          </p>
        </div>

        {/* ================= TEAM ================= */}

        <h2 className="text-lg tracking-widest text-white mt-32 mb-10 text-center">
          ── THE TEAM ──
        </h2>

        <div className="border border-white/10 rounded-2xl px-10 py-12 bg-white/5 backdrop-blur-md">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* FOUNDER */}
            <div className="flex items-center justify-between gap-6 px-6 py-8 rounded-xl border border-white/10 bg-white/5 min-h-[160px]">

              <div className="flex items-center gap-6">
                <img
                  src="https://github.com/Abhay1211.png"
                  alt="Abhay"
                  className="w-24 h-24 object-cover rounded-full border border-white/20 flex-shrink-0"
                />

                <div className="text-left">
                  <h3 className="text-lg font-semibold">Abhay Raghav</h3>

                  <p className="text-xs text-gray-400 mb-2">
                    FOUNDER & MAINTAINER
                  </p>

                  <p className="text-gray-400 text-sm">
                    Building LetsWatch to simplify entertainment discovery.
                  </p>
                </div>
              </div>

              {/* GitHub */}
              <a
                href="https://github.com/Abhay1211"
                target="_blank"
                className="text-gray-400 hover:text-white transition hover:scale-110"
              >
                <Code size={22} />
              </a>
            </div>

            {/* CONTRIBUTOR */}
            <div className="flex items-center justify-between gap-6 px-6 py-8 rounded-xl border border-white/10 bg-white/5 min-h-[160px]">

              <div className="flex items-center gap-6">
                <img
                  src="https://github.com/Rizwan-Raza.png"
                  alt="Rizwan"
                  className="w-24 h-24 object-cover rounded-full border border-white/20 flex-shrink-0"
                />

                <div className="text-left">
                  <h3 className="text-lg font-semibold">Rizwan Raza</h3>

                  <p className="text-xs text-gray-400 mb-2">
                    GUIDE / CONTRIBUTOR
                  </p>

                  <p className="text-gray-400 text-sm">
                    Helping improve LetsWatch and guiding development decisions.
                  </p>
                </div>
              </div>

              {/* GitHub */}
              <a
                href="https://github.com/Rizwan-Raza"
                target="_blank"
                className="text-gray-400 hover:text-white transition hover:scale-110"
              >
                <Code size={22} />
              </a>
            </div>

          </div>
        </div>

      </div>
    </main>
  );
}