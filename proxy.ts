import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isValidSessionCookie } from "@/lib/auth";

export async function proxy(req: NextRequest) {
  const publicPaths = ["/admin/login", "/api/admin/login"];
  if (publicPaths.includes(req.nextUrl.pathname)) return NextResponse.next();

  const cookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const valid = await isValidSessionCookie(cookie);

  if (!valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
