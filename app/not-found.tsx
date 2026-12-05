import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main not-found-main">
        <div className="not-found-box">
          <div className="not-found-code">404</div>
          <h1>Page not found</h1>
          <p>The page you are looking for does not exist or has been moved.</p>
          <Link href="/" className="pill not-found-btn" data-active="true">
            Back home
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}
