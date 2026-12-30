import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:8080").replace(/\/+$/, "");

export function problem(status: number, detail: string) {
  return NextResponse.json({ detail }, { status });
}

export function forwardedFor(request: NextRequest): Record<string, string> {
  const address = request.headers.get("x-forwarded-for");
  return address ? { "X-Forwarded-For": address } : {};
}

export async function callBackend(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, cache: "no-store", redirect: "manual" });
  } catch {
    return problem(502, "O backend não está a responder.");
  }
}
