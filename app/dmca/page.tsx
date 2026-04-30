export default function DMCAPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <div className="max-w-5xl mx-auto text-center px-6 py-28 text-white">

        {/* TITLE */}
        <h1 className="text-5xl md:text-7xl font-extrabold mb-4">
          DMCA Policy
        </h1>

        <p className="text-gray-400 mb-20">
          Copyright Takedown Requests 🛡️
        </p>

        {/* ================= OVERVIEW TITLE ================= */}
        <h2 className="text-lg tracking-widest text-purple-400 mb-6">
          ── DMCA OVERVIEW ──
        </h2>

        {/* ================= OVERVIEW CARD ================= */}
        <div className="border border-purple-500/20 rounded-2xl px-10 py-12 
                        bg-white/5 backdrop-blur-md 
                        shadow-[0_0_30px_rgba(168,85,247,0.15)]">

          <p className="text-gray-400 leading-7 max-w-3xl mx-auto text-left md:text-center">
            We take intellectual property rights seriously and comply with the Digital Millennium Copyright Act (DMCA). 
            If you believe that content lin ked from our site infringes your copyright, please follow the procedure outlined below.
            <br /><br />
            <span className="text-white font-semibold">Please Note:</span> LetsWatch is a directory service that provides links to third-party sites. 
            We do not host, store, or control any content. All content is hosted by independent third-party websites. 
            We have no control over the content on these third-party sites.
          </p>

        </div>

      </div>
    </main>
  );
}