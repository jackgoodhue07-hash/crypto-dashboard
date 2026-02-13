import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PROTECTED_PATHS = ["/dashboard", "/affiliate", "/subscribe"];

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // Always allow these public routes
  if (
    pathname.startsWith("/api") ||
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/verify")
  ) {
    return NextResponse.next();
  }

  // Terms page: must be signed in to view (so we can store acceptance)
  if (pathname === "/terms") {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
      const url = new URL("/login", req.url);
      url.searchParams.set("callbackUrl", "/terms");
      return NextResponse.redirect(url);
    }

    // If already accepted, don't allow visiting Terms again
    if ((token as any).termsAcceptedAt) {
      // If subscribed, go dashboard; otherwise go landing
      if ((token as any).subscriptionStatus === "active") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  }

  // Only protect these routes
  if (!PROTECTED_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // Not signed in → login
  if (!token) {
    const url = new URL("/login", req.url);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  // Before /subscribe: require Terms accepted (but NOT subscription yet)
  if (pathname.startsWith("/subscribe")) {
    if (!(token as any).termsAcceptedAt) {
      const url = new URL("/terms", req.url);
      url.searchParams.set("next", "/subscribe");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // For dashboard/affiliate: must be subscribed
  if ((token as any).subscriptionStatus !== "active") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // Must have accepted terms to access dashboard/affiliate too
  if (!(token as any).termsAcceptedAt) {
    const url = new URL("/terms", req.url);
    url.searchParams.set("next", "/dashboard");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}
