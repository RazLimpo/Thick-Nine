// app/api/client/login-activity/route.ts
// Next.js App Router — proxy → Express GET /api/client/login-activity

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://thick-nine-backend.onrender.com";

export async function GET(request: NextRequest) {
  try {
    const qs = request.nextUrl.search || "";
    const headers: Record<string, string> = { Accept: "application/json" };
    const authHeader = request.headers.get("authorization");
    const cookie = request.headers.get("cookie");
    if (authHeader) headers.Authorization = authHeader;
    if (cookie) headers.Cookie = cookie;

    const response = await fetch(
      `${BACKEND_URL}/api/client/login-activity${qs}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    );

    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    console.error("GET login-activity proxy error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
