"use client";

import { Button, Notice, TextField, signIn } from "@nego-ango/web-core";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { firebaseEnabled, hasCode, signInWithPassword } from "@/lib/firebase";
import type { User } from "@/lib/firebase";
import { ConfirmEmail } from "../_auth/ConfirmEmail";
import { GoogleButton } from "../_auth/GoogleButton";
import { PasswordField } from "../_auth/PasswordField";
import { authErrorMessage, openSession } from "../_auth/session";

/** Devolve undefined quando o Firebase não conhece este email com esta senha. */
async function firebaseUser(email: string, password: string): Promise<User | undefined> {
  if (!firebaseEnabled) return undefined;
  try {
    return await signInWithPassword(email, password);
  } catch (error) {
    const unknown = ["auth/invalid-credential", "auth/user-not-found", "auth/wrong-password"];
    if (hasCode(error, ...unknown)) return undefined;
    throw error;
  }
}

export function LoginForm() {
  const [unconfirmed, setUnconfirmed] = useState<User>();
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email"));
    const password = String(data.get("password"));
    setSending(true);
    setError(undefined);
    try {
      const user = await firebaseUser(email, password);
      if (user?.emailVerified) {
        await openSession(user);
      } else if (user) {
        setUnconfirmed(user);
      } else {
        // As contas criadas antes do Firebase têm a senha no backend.
        await signIn(email, password);
        window.location.replace("/projectos");
      }
    } catch (reason) {
      setError(authErrorMessage(reason));
      setSending(false);
    }
  }

  if (unconfirmed) return <ConfirmEmail user={unconfirmed} />;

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
        />
        <PasswordField
          label="Senha"
          name="password"
          autoComplete="current-password"
          placeholder="A sua senha"
          required
        />
        <Link
          href="/recuperar-senha"
          replace
          scroll={false}
          className="self-end text-sm font-medium text-(--link) underline underline-offset-2"
        >
          Esqueceu a senha?
        </Link>
        {error && <Notice>{error}</Notice>}
        <Button type="submit" variant="primary" disabled={sending}>
          {sending ? "A entrar…" : "Entrar"}
        </Button>
      </form>
    </>
  );
}
