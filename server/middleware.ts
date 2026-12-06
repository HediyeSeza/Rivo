import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { allowedOrigins } from "@/lib/origins";

export function middleware(request: NextRequest) {
  const origin = request.headers.get("origin") ?? "";
  const headers = new Headers();

  // Echo the caller's origin only when it is on the allow list.
  if (allowedOrigins.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Vary", "Origin");
  }
  headers.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: 200, headers });
  }

  const response = NextResponse.next();
  headers.forEach((value, key) => response.headers.set(key, value));
  return response;
}

export const config = {
  matcher: "/api/:path*",
};
