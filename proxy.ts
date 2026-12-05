import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import {
  forbiddenResponse,
  isAuthorizedAdminIdentity,
  unauthorizedResponse,
} from "@/lib/admin-auth";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const session = await auth();

  if (pathname.startsWith("/api/admin")) {
    if (!session?.user) {
      return unauthorizedResponse();
    }
    if (
      !isAuthorizedAdminIdentity(
        session.user.githubUsername,
        session.user.githubId
      )
    ) {
      return forbiddenResponse();
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!session?.user) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
