import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { BACKEND_URL, callBackend, forwardedFor, problem } from "./backend";
import type { SessionOptions } from "./options";

interface BackendSession {
  token: string;
  expiresAt: string;
  user: { role: string };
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
