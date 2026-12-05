import { redirect } from "next/navigation";
import { LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { signOut } from "@/auth";
import { getAdminAccessState } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const access = await getAdminAccessState();

  if (access.status === "unauthenticated") {
    redirect("/admin/login?callbackUrl=/admin");
  }

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/admin/login" });
  }

  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main subpage-main">
        <section className="subpage-hero">
          <p className="subpage-eyebrow">ADMINISTRATION</p>
          <h1>Let&apos;sWatch Admin</h1>
          <p className="subpage-subtitle">
            Security foundation &amp; authenticated session status
          </p>
        </section>

        <section className="subpage-section">
          <div
            className="card subpage-card"
            style={{ maxWidth: "560px", margin: "0 auto" }}
          >
            {access.status === "forbidden" ? (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px",
                    color: "var(--danger)",
                  }}
                >
                  <ShieldAlert size={22} aria-hidden="true" />
                  <h2 style={{ margin: 0 }}>Access Denied (403)</h2>
                </div>
                <p style={{ marginBottom: "18px", opacity: 0.9 }}>
                  Signed in as{" "}
                  <strong>
                    @{access.githubUsername ?? "unknown"}
                  </strong>
                  , which is not on the administrator allowlist for this
                  instance.
                </p>
                <form action={handleSignOut}>
                  <button
                    type="submit"
                    className="btn"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </form>
              </>
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginBottom: "12px",
                  }}
                >
                  <ShieldCheck size={22} aria-hidden="true" />
                  <h2 style={{ margin: 0 }}>Authenticated Administrator</h2>
                </div>
                <p style={{ marginBottom: "8px" }}>
                  GitHub Username:{" "}
                  <strong>@{access.admin.githubUsername}</strong>
                </p>
                <p style={{ marginBottom: "20px", opacity: 0.8 }}>
                  GitHub User ID: <code>{access.admin.githubId}</code>
                </p>
                <form action={handleSignOut}>
                  <button
                    type="submit"
                    className="btn"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
