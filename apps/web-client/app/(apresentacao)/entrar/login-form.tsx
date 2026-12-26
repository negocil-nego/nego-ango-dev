"use client";

import { Button, Notice, TextField, errorMessage, signIn } from "@nego-ango/web-core";
import { useState } from "react";
import type { FormEvent } from "react";
import { PasswordField } from "../_auth/PasswordField";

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
      window.location.replace("/projectos");
    } catch (reason) {
      setError(errorMessage(reason));
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="O seu email"
        required
      />
      <PasswordField
        label="Senha"
        name="password"
        autoComplete="current-password"
        placeholder="A sua senha"
        required
      />
      {error && <Notice>{error}</Notice>}
      <Button type="submit" variant="primary" disabled={sending} className="mt-3">
        {sending ? "A entrar…" : "Entrar"}
      </Button>
    </form>
  );
}
