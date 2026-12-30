"use client";

import { Button, Notice, TextField } from "@nego-ango/web-core";
import { useState } from "react";
import type { FormEvent } from "react";
import { sendPasswordReset } from "@/lib/firebase";
import { authErrorMessage } from "../_auth/session";

/** O Firebase envia o email e mostra a página onde se escolhe a senha nova. */
export function RecoverForm() {
  const [sentTo, setSentTo] = useState<string>();
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setSending(true);
    setError(undefined);
    try {
      await sendPasswordReset(email);
      setSentTo(email);
    } catch (reason) {
      setError(authErrorMessage(reason));
    }
    setSending(false);
  }

  if (sentTo) {
    return (
      <p role="status">
        Se houver uma conta com o email <strong className="break-words">{sentTo}</strong>, vai
        receber uma ligação para escolher uma senha nova. Se não a encontrar, veja no spam.
      </p>
    );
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
      {error && <Notice>{error}</Notice>}
      <Button type="submit" variant="primary" disabled={sending} className="mt-3">
        {sending ? "A enviar…" : "Enviar ligação"}
      </Button>
    </form>
  );
}
