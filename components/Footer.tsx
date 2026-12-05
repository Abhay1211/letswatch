import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <nav className="site-footer-links" aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/request">Request</Link>
          <Link href="/dmca">DMCA</Link>
        </nav>

        <p className="site-footer-copy">
          LetsWatch · Streaming entertainment directory
        </p>
      </div>
    </footer>
  );
}
