import { sessionGuard } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

export const proxy = sessionGuard(session, ["/", "/entrar", "/criar-conta"], "/projectos");

export const config = {
  // As rotas /api respondem com 401 em vez de redireccionar.
  matcher: "/((?!api|_next|favicon.ico).*)",
};
