"use client";

import { Button, Notice, TextField } from "@nego-ango/web-core";
import { useState } from "react";
import type { FormEvent } from "react";
import { createAccount, sendConfirmation } from "@/lib/firebase";
import type { User } from "@/lib/firebase";
import { ConfirmEmail } from "../_auth/ConfirmEmail";
import { GoogleButton } from "../_auth/GoogleButton";
import { PasswordField } from "../_auth/PasswordField";
import { authErrorMessage } from "../_auth/session";

export function SignUpForm() {
  const [user, setUser] = useState<User>();
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSending(true);
    setError(undefined);
    try {
      const created = await createAccount(String(data.get("email")), String(data.get("password")));
      // A conta já existe. Se o email falhar, o passo seguinte deixa enviá-lo outra vez.
      await sendConfirmation(created).catch((reason) => setError(authErrorMessage(reason)));
      setUser(created);
    } catch (reason) {
      setError(authErrorMessage(reason));
      setSending(false);
    }
  }

  if (user) return <ConfirmEmail user={user} initialError={error} />;

  return (
    <>
      <GoogleButton />
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="O seu email"
          required
          maxLength={200}
        />
        <PasswordField
          label="Senha"
          name="password"
          autoComplete="new-password"
          placeholder="A sua senha"
          required
          minLength={10}
          maxLength={72}
          hint="Pelo menos 10 caracteres."
        />
        {error && <Notice>{error}</Notice>}
        <Button type="submit" variant="primary" disabled={sending} className="mt-3">
          {sending ? "A criar…" : "Criar conta"}
        </Button>
      </form>
    </>
  );
}
