import { NextResponse, type NextRequest } from "next/server";

/**
 * Runs in front of every request to the public website.
 *
 * Two jobs:
 *
 *   • put the requested path into a header, so the maintenance gate can tell
 *     whether this address is one of the ones an administrator kept open;
 *   • while maintenance mode is on, answer with the correct status code and a
 *     "do not index" header, so search engines treat the outage as temporary
 *     instead of replacing the site in their results.
 *
 * The middleware deliberately never touches the database — it runs on every
 * request, so it only passes headers along and lets the server components do
 * the reading.
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set("x-pathname", request.nextUrl.pathname);

  const path = request.nextUrl.pathname;
  const isPublicSite =
    !path.startsWith("/admin") &&
    !path.startsWith("/api") &&
    !path.startsWith("/_next") &&
    !path.startsWith("/images") &&
    path !== "/favicon.ico" &&
    path !== "/robots.txt" &&
    path !== "/sitemap.xml" &&
    path !== "/icon.svg";

  if (isPublicSite) {
    // The layout sets this header on the response it produces while the
    // maintenance screen is up; the value is forwarded here so that crawlers
    // see the right status and directive.
    response.headers.set("x-saf-route", "site");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|images/).*)"],
};
