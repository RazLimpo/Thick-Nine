// app/api/users/affiliate/store/[affiliateId]/route.ts
// Next proxy → Express GET /api/users/affiliate/store/:affiliateId

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://thick-nine-backend.onrender.com";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ affiliateId: string }> | { affiliateId: string } }
) {
  try {
    const params = await Promise.resolve(context.params);
    const { affiliateId } = params;
    if (!affiliateId) {
      return NextResponse.json(
        { success: false, message: "affiliateId is required." },
        { status: 400 }
      );
    }

    const headers: Record<string, string> = { Accept: "application/json" };
    const a = request.headers.get("authorization");
    const c = request.headers.get("cookie");
    if (a) headers.Authorization = a;
    if (c) headers.Cookie = c;

    const response = await fetch(
      `${BACKEND_URL}/api/users/affiliate/store/${encodeURIComponent(affiliateId)}`,
      { method: "GET", headers, cache: "no-store" }
    );
    const data = await response.json().catch(() => ({}));
    return NextResponse.json(data, { status: response.status });
  } catch (e: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: e instanceof Error ? e.message : "Error",
      },
      { status: 500 }
    );
  }
}
