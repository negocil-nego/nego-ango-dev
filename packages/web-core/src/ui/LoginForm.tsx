"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { errorMessage, signIn } from "../api/client";
import { Brand, Button, Notice, TextField } from "./index";

export function AuthPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-4 py-12">
      <div>
        <p className="text-lg">
          <Brand size={56} />
        </p>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {children}
    </main>
  );
}

export function LoginForm() {
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSending(true);
    setError(undefined);
    try {
      await signIn(String(data.get("email")), String(data.get("password")));
      window.location.assign("/");
    } catch (reason) {
      setError(errorMessage(reason));
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField label="Email" name="email" type="email" autoComplete="email" required />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {error && <Notice>{error}</Notice>}
      <Button type="submit" variant="primary" disabled={sending}>
        {sending ? "A entrar…" : "Entrar"}
      </Button>
    </form>
  );
}
