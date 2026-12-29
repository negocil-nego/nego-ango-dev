import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { BACKEND_URL, callBackend, forwardedFor, problem } from "./backend";
import type { SessionOptions } from "./options";

/** Para app/api/backend/[...path]/route.ts. */
export function backendHandler(options: SessionOptions) {
  return async (request: NextRequest, context: { params: Promise<{ path: string[] }> }) => {
    const { path } = await context.params;
    const unsafe = path.some((segment) => segment === "." || segment === ".." || segment === "");
    if (unsafe || !options.allowedPrefixes.includes(path[0] ?? "")) {
      return problem(404, "Caminho inexistente.");
    }
    const token = request.cookies.get(options.cookieName)?.value;
    if (!token) return problem(401, "Inicie sessão para continuar.");

    const url = `${BACKEND_URL}/api/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
    const body = request.method === "GET" ? "" : await request.text();
    const response = await callBackend(url, {
      method: request.method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...forwardedFor(request),
      },
      body: body || undefined,
    });
    const empty = response.status === 204 || response.status === 202;
    return new NextResponse(empty ? null : await response.text(), {
      status: response.status,
      headers: empty ? undefined : { "Content-Type": "application/json" },
    });
  };
}
