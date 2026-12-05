import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import { isAuthorizedAdminIdentity } from "@/lib/admin-auth";

declare module "next-auth" {
  interface Session {
    user: {
      githubUsername?: string | null;
      githubId?: string | null;
      isAdmin: boolean;
    } & DefaultSession["user"];
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    jwt({ token, account, profile }) {
      if (account?.provider === "github" && profile) {
        const ghProfile = profile as { login?: unknown; id?: unknown };
        const login =
          typeof ghProfile.login === "string" ? ghProfile.login : null;
        const id =
          typeof ghProfile.id === "number" || typeof ghProfile.id === "string"
            ? String(ghProfile.id)
            : account.providerAccountId ?? null;

        token.githubUsername = login;
        token.githubId = id;
      }
      return token;
    },
    session({ session, token }) {
      const githubUsername =
        typeof token.githubUsername === "string" ? token.githubUsername : null;
      const githubId =
        typeof token.githubId === "string" ? token.githubId : null;

      session.user.githubUsername = githubUsername;
      session.user.githubId = githubId;
      session.user.isAdmin = isAuthorizedAdminIdentity(
        githubUsername,
        githubId
      );
      return session;
    },
    redirect({ url, baseUrl }) {
      if (url.startsWith("/") && !url.startsWith("//")) {
        return `${baseUrl}${url}`;
      }
      try {
        const parsed = new URL(url);
        if (parsed.origin === baseUrl) {
          return url;
        }
      } catch {
        // Fall through to safe default
      }
      return `${baseUrl}/admin`;
    },
  },
});
