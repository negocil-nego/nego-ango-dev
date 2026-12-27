import { sessionGuard } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

export const proxy = sessionGuard(session, ["/", "/entrar", "/criar-conta", "/recuperar-senha"], "/projectos");

export const config = {
  // As rotas /api respondem com 401 em vez de redireccionar. A documentação abre com e sem sessão.
  matcher: "/((?!api|_next|favicon.ico|(?:react|react-native|flutter)$).*)",
};
