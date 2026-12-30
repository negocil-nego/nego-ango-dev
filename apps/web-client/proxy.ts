import { sessionGuard } from "@nego-ango/web-core/server";
import { session } from "@/lib/session";

export const proxy = sessionGuard(
  session,
  ["/sign-in", "/sign-up", "/reset-password"],
  "/dashboard",
);

export const config = {
  // As rotas /api respondem com 401 em vez de redireccionar.
  // A página inicial e a documentação abrem com e sem sessão.
  // Os ícones e o logótipo também abrem sem sessão, para aparecerem na entrada.
  matcher: "/((?!$|api|_next|favicon.ico|apple-icon|logo.svg|(?:react|react-native|flutter)$).*)",
};
