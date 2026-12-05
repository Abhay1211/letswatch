import { redirect } from "next/navigation";
import { ShieldCheck, AlertTriangle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { signIn } from "@/auth";
import { sanitizeRedirectPath } from "@/lib/admin-auth";
import { getAdminAccessState } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string;
    error?: string;
  }>;
};

function getSafeErrorMessage(error?: string): string | null {
  if (!error) return null;
  if (error === "OAuthCallbackError" || error === "OAuthSignin") {
    return "GitHub sign-in could not be completed. Verify OAuth configuration and try again.";
  }
  if (error === "Configuration") {
    return "Authentication is not configured on this server yet.";
  }
  return "Authentication failed. Please try again.";
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const safeCallback = sanitizeRedirectPath(params.callbackUrl, "/admin");
  const access = await getAdminAccessState();

  if (access.status === "authorized") {
    redirect(safeCallback);
  }

  const errorMessage = getSafeErrorMessage(params.error);

  async function handleGitHubSignIn() {
    "use server";
    await signIn("github", { redirectTo: safeCallback });
  }

  return (
    <>
      <Navbar searchEnabled={false} />

      <main className="page-main subpage-main">
        <section className="subpage-hero">
          <p className="subpage-eyebrow">ADMINISTRATION</p>
          <h1>Admin Sign In</h1>
          <p className="subpage-subtitle">
            Authenticate with your authorized GitHub account to continue.
          </p>
        </section>

        <section className="subpage-section">
          <div
            className="card subpage-card"
            style={{ maxWidth: "460px", margin: "0 auto" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <ShieldCheck size={20} aria-hidden="true" />
              <h2 style={{ margin: 0 }}>GitHub OAuth Required</h2>
            </div>

            <p style={{ marginBottom: "20px", opacity: 0.85 }}>
              Access to <code>/admin</code> and administrative APIs is
              restricted to the server-configured GitHub administrator account.
            </p>

            {errorMessage && (
              <div
                role="alert"
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  marginBottom: "18px",
                  border: "1px solid var(--danger)",
                  background:
                    "color-mix(in oklab, var(--danger) 14%, transparent)",
                  color: "var(--text)",
                  fontSize: "0.9rem",
                }}
              >
                <AlertTriangle
                  size={18}
                  aria-hidden="true"
                  style={{ flexShrink: 0, marginTop: "2px" }}
                />
                <span>{errorMessage}</span>
              </div>
            )}

            <form action={handleGitHubSignIn}>
              <button
                type="submit"
                className="btn btn-primary"
                style={{
                  width: "100%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span>Sign in with GitHub</span>
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
