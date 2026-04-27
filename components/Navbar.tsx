import Link from "next/link";

function Navbar() {
  return (
    <nav className="flex justify-between items-center px-6 py-4 border-b border-gray-800">
      <h1 className="text-lg font-semibold">LetsWatch</h1>

      <div className="flex gap-6 items-center">
        <Link href="/" className="hover:text-gray-300">
          Home
        </Link>

        <Link href="/about" className="hover:text-gray-300">
          About
        </Link>

        <button className="bg-white text-black px-4 py-1 rounded-md">
          Support
        </button>
      </div>
    </nav>
  );
}