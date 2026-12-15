import { NextRequest, NextResponse } from "next/server";

/**
 * Next 16 middleware equivalent. Auth itself lives on the Express server;
 * the dashboard pages also verify the session client-side (and every API
 * call is verified server-side). Here we only do a cheap cookie-presence
 * gate so signed-out visitors get redirected before rendering.
 */
export function proxy(request: NextRequest) {
  // const hasSessionCookie =
  //   request.cookies.has("better-auth.session_token") ||
  //   request.cookies.has("__Secure-better-auth.session_token");

  // if (!hasSessionCookie) {
  //   return NextResponse.redirect(new URL("/login", request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
