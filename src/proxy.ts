import { NextResponse, type NextRequest } from "next/server";

// Vérification « optimiste » : redirige vers la connexion si aucun cookie de
// session n'est présent. La vraie vérification (signature, expiration) est
// faite côté serveur par `requireAdmin()` dans chaque page et action.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  if (!request.cookies.has("bi_session")) {
    const url = new URL("/admin/login", request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
