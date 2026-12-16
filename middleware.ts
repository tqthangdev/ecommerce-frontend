import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  if (
    pathname.startsWith("/admin") || pathname === "/orders" ||
    pathname.startsWith("/orders/")
  ) {
    if (!refreshToken) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Login and registration must remain reachable even when a stale refresh
  // cookie exists. The client validates the session with the auth API.

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/orders",
    "/orders/:path*",
    "/login",
    "/register",
  ],
};
