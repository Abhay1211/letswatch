"use client";

import Link from "next/link";
import { Home, Info, Shield, Heart, X } from "lucide-react";
import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="flex justify-between items-center px-6 py-4 border-b border-white/10 bg-white/5 backdrop-blur-md">
        <Link href="/" className="text-lg font-semibold">
          <span className="text-gray-400">L</span>etsWatch
        </Link> 

        <div className="flex gap-6 items-center">
          <Link href="/" className="flex items-center gap-1 hover:text-gray-300">
            <Home size={16} />
            Home
          </Link>

          <Link href="/about" className="flex items-center gap-1 hover:text-gray-300">
            <Info size={16} />
            About
          </Link>

          <Link href="/dmca" className="flex items-center gap-1 hover:text-gray-300">
            <Shield size={16} />
            DMCA
          </Link>

          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-1 bg-white text-black px-4 py-1 rounded-md"
          >
            <Heart size={16} />
            Support
          </button>
        </div>
      </nav>

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#0b1220] border border-gray-700 rounded-lg p-6 w-[90%] max-w-md relative text-center">

            {/* CLOSE BUTTON */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <h2 className="text-2xl font-semibold mb-3">
              Support LetsWatch 💜
            </h2>

            <p className="text-gray-400 text-sm mb-6">
              If this project helped you even a little, you can support it.
              <br />
              Every contribution helps keep it running 🙏
            </p>

            {/* QR CODE */}
            <div className="bg-white p-3 rounded-lg inline-block">
              <QRCodeCanvas
                value="upi://pay?pa=8178129709@ybl&pn=LetsWatch&cu=INR"
                size={180}
              />
            </div>

            <p className="text-gray-500 text-xs mt-4">
              Scan to donate via UPI
            </p>
          </div>
        </div>
      )}
    </>
  );
}