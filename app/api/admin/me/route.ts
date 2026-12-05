import { NextResponse } from "next/server";
import { NO_STORE_HEADERS } from "@/lib/admin-auth";
import { requireAdmin } from "@/lib/admin-session";

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.ok) {
    return guard.response;
  }

  return NextResponse.json(
    {
      authorized: true,
      admin: {
        githubUsername: guard.admin.githubUsername,
        githubId: guard.admin.githubId,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.ok) {
    return guard.response;
  }

  return NextResponse.json(
    {
      authorized: true,
      method: "POST",
      admin: {
        githubUsername: guard.admin.githubUsername,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
