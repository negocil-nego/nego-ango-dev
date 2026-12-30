import type { NextRequest } from "next/server";
import { BACKEND_URL, callBackend, forwardedFor, problem } from "./backend";
import type { SessionOptions } from "./options";

const headers = ["content-type", "content-disposition", "content-length"];

/**
 * Para app/d/[code]/route.ts, os links curtos dos documentos. Qualquer pessoa pode ter o link, mas o
 * conteúdo só sai com a sessão do dono ou de um administrador, que o backend confirma. O ficheiro passa por aqui, sem
 * redireccionar, para não se ver onde está guardado.
 */
export function fileHandler(options: SessionOptions) {
  return async (request: NextRequest, context: { params: Promise<{ code: string }> }) => {
    const { code } = await context.params;
    const token = request.cookies.get(options.cookieName)?.value;
    if (!token) return problem(401, "Inicie sessão para continuar.");

    const response = await callBackend(`${BACKEND_URL}/api/d/${encodeURIComponent(code)}`, {
      headers: { Authorization: `Bearer ${token}`, ...forwardedFor(request) },
    });
    const result = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
    for (const name of headers) {
      const value = response.headers.get(name);
      if (value) result.set(name, value);
    }
    return new Response(response.body, { status: response.status, headers: result });
  };
}
