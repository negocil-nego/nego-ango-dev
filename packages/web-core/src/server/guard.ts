import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { SessionOptions } from "./options";

/**
 * Para proxy.ts. É só uma ajuda à navegação: quem decide o acesso aos dados é o backend,
 * que verifica o token em cada pedido. `home` é a página de quem já tem sessão.
 */
export function sessionGuard(options: SessionOptions, publicPaths: string[], home = "/") {
  return (request: NextRequest) => {
    const signedIn = request.cookies.has(options.cookieName);
    const isPublic = publicPaths.includes(request.nextUrl.pathname);
    if (!signedIn && !isPublic) return NextResponse.redirect(new URL("/sign-in", request.url));
    if (signedIn && isPublic) return NextResponse.redirect(new URL(home, request.url));
    return NextResponse.next();
  };
}
