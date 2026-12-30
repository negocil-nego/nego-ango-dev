"use client";

import useSWR, { mutate } from "swr";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

async function request<T>(url: string, method: Method, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      // Num FormData é o browser que escreve o Content-Type.
      headers:
        body === undefined || body instanceof FormData
          ? undefined
          : { "Content-Type": "application/json" },
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Sem ligação ao servidor. Verifique a rede e tente novamente.");
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Uma página de erro em HTML não interessa ao utilizador.
  }
  if (!response.ok) {
    const problem = (data ?? {}) as { detail?: string; fieldErrors?: Record<string, string> };
    throw new ApiError(
      response.status,
      problem.detail ?? "O servidor não conseguiu responder. Tente novamente.",
      problem.fieldErrors,
    );
  }
  return data as T;
}

/** Chama o backend através do Next.js, que junta o token da sessão. */
export async function api<T>(path: string, method: Method = "GET", body?: unknown): Promise<T> {
  try {
    return await request<T>(`/api/backend${path}`, method, body);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // A sessão expirou ou a conta foi desactivada.
      await signOut();
    }
    throw error;
  }
}

/**
 * Lê dados e mantém-nos em cache. Um caminho nulo adia a leitura. Com `keepPreviousData`, os dados
 * antigos ficam à vista enquanto se lê o caminho novo, para uma tabela não piscar ao filtrar.
 */
export function useApi<T>(path: string | null, options?: { keepPreviousData?: boolean }) {
  return useSWR<T, ApiError>(path, (key: string) => api<T>(key), {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    ...options,
  });
}

/** Esquece o que foi lido, para a próxima página não mostrar dados antigos. */
export function forget(path: string) {
  return mutate(path, undefined, { revalidate: true });
}

export function signIn(email: string, password: string) {
  return request<void>("/api/session", "POST", { email, password });
}

/** `idToken` é o token que o Firebase devolve depois de a pessoa entrar ou criar conta. */
export function signInWithFirebase(idToken: string) {
  return request<void>("/api/session/firebase", "POST", { idToken });
}

export async function signOut() {
  await request<void>("/api/session", "DELETE").catch(() => undefined);
  // Recarrega a página para não ficar nada da sessão anterior na memória.
  window.location.assign("/sign-in");
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "Ocorreu um erro inesperado.";
}

export function fieldErrorsOf(error: unknown): Record<string, string> {
  return error instanceof ApiError ? error.fieldErrors : {};
}
