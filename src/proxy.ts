import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { isStaffRole } from "@/lib/permissions";
import { getAuthSecret } from "@/lib/auth-secret";

async function resolveSessionToken(request: NextRequest) {
  const secret = getAuthSecret();
  const hasSecureCookie = request.cookies.has("__Secure-next-auth.session-token");
  const hasStandardCookie = request.cookies.has("next-auth.session-token");

  if (hasSecureCookie) {
    const token = await getToken({
      req: request,
      secret,
      cookieName: "__Secure-next-auth.session-token",
      secureCookie: true,
    });
    if (token) return token;
  }

  if (hasStandardCookie) {
    const token = await getToken({
      req: request,
      secret,
      cookieName: "next-auth.session-token",
      secureCookie: false,
    });
    if (token) return token;
  }

  // Fallback: check default resolution (e.g. Authorization Bearer header or chunked cookies)
  return (
    (await getToken({
      req: request,
      secret,
      cookieName: "__Secure-next-auth.session-token",
      secureCookie: true,
    })) ??
    (await getToken({
      req: request,
      secret,
      cookieName: "next-auth.session-token",
      secureCookie: false,
    }))
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isClientRoute = pathname.startsWith("/client");
  const isAdminRoute = pathname.startsWith("/admin");

  if (!isClientRoute && !isAdminRoute) {
    return NextResponse.next();
  }

  const token = await resolveSessionToken(request);

  if (!token) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/connexion";
    loginUrl.search = "";
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const role = token.role as string | undefined;

  if (isAdminRoute && !isStaffRole(role)) {
    const clientUrl = request.nextUrl.clone();
    clientUrl.pathname = "/client/dashboard";
    clientUrl.search = "";
    return NextResponse.redirect(clientUrl);
  }

  if (isClientRoute && isStaffRole(role)) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin/dashboard";
    adminUrl.search = "";
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/client/:path*", "/admin/:path*"],
};
