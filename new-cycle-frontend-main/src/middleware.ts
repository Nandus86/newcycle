import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authToken = request.cookies.get("auth_token");
  const isLoginRoute = pathname === "/ryu";

  if (isLoginRoute && authToken) {
    const urlRedirect = request.nextUrl.clone();
    urlRedirect.pathname = "/admin";
    return NextResponse.redirect(urlRedirect);
  }

  if (isLoginRoute) {
    return NextResponse.next();
  }

  if (!authToken) {
    const urlRedirect = request.nextUrl.clone();
    urlRedirect.pathname = "/";
    return NextResponse.redirect(urlRedirect);
  }

  try {
    const decodedToken = jwtDecode(authToken.value);
    const isTokenExpired =
      decodedToken.exp && decodedToken.exp < Date.now() / 1000;

    if (isTokenExpired) {
      const urlRedirect = request.nextUrl.clone();
      urlRedirect.pathname = "/";

      const response = NextResponse.redirect(urlRedirect);
      response.cookies.delete("auth_token");

      return response;
    }

    return NextResponse.next();
  } catch {
    const urlRedirect = request.nextUrl.clone();
    urlRedirect.pathname = "/";

    const response = NextResponse.redirect(urlRedirect);
    response.cookies.delete("auth_token");

    return response;
  }
}

export const config = {
  matcher: ["/admin/:path*", "/ryu", "/admin"],
};
