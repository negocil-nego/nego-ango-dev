import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * O browser nunca vê o token. Fica num cookie httpOnly, e é o servidor do Next.js que o
 * junta aos pedidos para o backend.
 */
export interface SessionOptions {
  /** Diferente em cada aplicação, porque em localhost os cookies não separam as portas. */
  cookieName: string;
  /** Só deixa entrar quem tem este perfil. */
  requiredRole?: "ADMIN";
  /** Primeiros segmentos do caminho que esta aplicação pode chamar. */
  allowedPrefixes: string[];
}

interface BackendSession {
  token: string;
  expiresAt: string;
  user: { role: string };
}

const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/+$/, "");

function problem(status: number, detail: string) {
  return NextResponse.json({ detail }, { status });
}

function forwardedFor(request: NextRequest): Record<string, string> {
  const address = request.headers.get("x-forwarded-for");
  return address ? { "X-Forwarded-For": address } : {};
}

async function callBackend(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, cache: "no-store", redirect: "manual" });
  } catch {
    return problem(502, "O backend não está a responder.");
  }
}

function createSession(options: SessionOptions, backendPath: string) {
  return async (request: NextRequest) => {
    const response = await callBackend(`${BACKEND_URL}/api/auth/${backendPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...forwardedFor(request) },
      body: await request.text(),
    });
    if (!response.ok) {
      return new NextResponse(await response.text(), {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }
    const session = (await response.json()) as BackendSession;
    if (options.requiredRole && session.user.role !== options.requiredRole) {
      return problem(403, "Esta conta não tem acesso ao painel de administração.");
    }
    const result = new NextResponse(null, { status: 204 });
    result.cookies.set(options.cookieName, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(session.expiresAt),
    });
    return result;
  };
}

/** Para app/api/session/route.ts. */
export function sessionHandlers(options: SessionOptions) {
  return {
    POST: createSession(options, "login"),
    DELETE: async () => {
      const response = new NextResponse(null, { status: 204 });
      response.cookies.delete(options.cookieName);
      return response;
    },
  };
}

/** Para app/api/session/firebase/route.ts. À parte, porque o web-admin só aceita senhas do backend. */
export function firebaseSessionHandler(options: SessionOptions) {
  return createSession(options, "firebase");
}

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

/**
 * Para proxy.ts. É só uma ajuda à navegação: quem decide o acesso aos dados é o backend,
 * que verifica o token em cada pedido. `home` é a página de quem já tem sessão.
 */
export function sessionGuard(options: SessionOptions, publicPaths: string[], home = "/") {
  return (request: NextRequest) => {
    const signedIn = request.cookies.has(options.cookieName);
    const isPublic = publicPaths.includes(request.nextUrl.pathname);
    if (!signedIn && !isPublic) return NextResponse.redirect(new URL("/entrar", request.url));
    if (signedIn && isPublic) return NextResponse.redirect(new URL(home, request.url));
    return NextResponse.next();
  };
}
