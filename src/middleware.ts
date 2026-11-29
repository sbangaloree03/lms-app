// Middleware runs BEFORE a page loads. It reads the JWT session cookie and
// redirects users who are not allowed to see a page.
import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

const PROTECTED = ["/dashboard", "/courses", "/instructor"];
const AUTH_PAGES = ["/login", "/register"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  // 1. Not logged in -> send to login, remembering where they wanted to go
  if (!user && PROTECTED.some((p) => pathname.startsWith(p))) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  // 2. Instructor-only areas
  const instructorOnly = pathname.startsWith("/instructor") || /^\/courses\/[^/]+\/manage/.test(pathname);
  if (user && instructorOnly && user.role !== "INSTRUCTOR") {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  // 3. Already logged in -> no need to see login/register
  if (user && AUTH_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  return NextResponse.next();
});

// Skip API routes (they check auth themselves) and static files
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
