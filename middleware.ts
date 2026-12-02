import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Redirect legacy election auth URLs; send remaining election routes home. */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return NextResponse.redirect(new URL(`/login${search}`, request.url));
  }
  if (pathname === "/register" || pathname.startsWith("/register/")) {
    return NextResponse.redirect(new URL(`/register${search}`, request.url));
  }
  if (pathname === "/verify" || pathname.startsWith("/verify/")) {
    return NextResponse.redirect(new URL(`/verify${search}`, request.url));
  }
  if (pathname === "/election" || pathname.startsWith("/election/")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/election", "/election/:path*"],
};
