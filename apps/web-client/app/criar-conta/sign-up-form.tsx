"use client";

import { Button, Notice, TextField, errorMessage, fieldErrorsOf, signUp } from "@nego-ango/web-core";
import { useState } from "react";
import type { FormEvent } from "react";

export function SignUpForm() {
  const [failure, setFailure] = useState<unknown>(null);
  const [sending, setSending] = useState(false);
  const errors = fieldErrorsOf(failure);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name));
    setSending(true);
    setFailure(null);
    try {
      await signUp({
        name: text("name"),
        username: text("username"),
        email: text("email"),
        password: text("password"),
      });
      window.location.replace("/");
    } catch (reason) {
      setFailure(reason);
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField label="Nome" name="name" autoComplete="name" required maxLength={120} error={errors.name} />
      <TextField
        label="Nome de utilizador"
        name="username"
        autoComplete="username"
        required
        pattern="[a-z0-9._\-]{3,60}"
        title="3 a 60 letras minúsculas, números, ponto, hífen ou _"
        hint="Letras minúsculas, números, ponto, hífen ou _."
        error={errors.username}
      />
      <TextField label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
      <TextField
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={72}
        hint="Pelo menos 10 caracteres."
        error={errors.password}
      />
      {failure !== null && <Notice>{errorMessage(failure)}</Notice>}
      <Button type="submit" variant="primary" disabled={sending}>
        {sending ? "A criar…" : "Criar conta"}
      </Button>
    </form>
  );
}
