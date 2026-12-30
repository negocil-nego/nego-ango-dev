"use client";

import { Button, Notice } from "@nego-ango/web-core";
import { useState } from "react";
import { sendConfirmation } from "@/lib/firebase";
import type { User } from "@/lib/firebase";
import { authErrorMessage, openSession } from "./session";

/** O último passo do registo: o backend só aceita contas com o email confirmado. */
export function ConfirmEmail({ user, initialError }: { user: User; initialError?: string }) {
  const [error, setError] = useState(initialError);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(undefined);
    setSent(false);
    try {
      await action();
    } catch (reason) {
      setError(authErrorMessage(reason));
    }
    setBusy(false);
  }

  const enter = () =>
    run(async () => {
      await user.reload();
      if (user.emailVerified) await openSession(user);
      else setError("O email ainda não está confirmado. Abra a ligação que enviámos.");
    });

  const resend = () =>
    run(async () => {
      await sendConfirmation(user);
      setSent(true);
    });

  return (
    <div className="flex flex-col gap-4">
      <p role="status">
        Enviámos uma ligação para <strong className="break-words">{user.email}</strong>. Abra-a para
        confirmar o email e volte aqui. Se não a encontrar, veja no spam.
      </p>
      {error && <Notice>{error}</Notice>}
      {sent && <Notice tone="neutral">Enviámos outra ligação.</Notice>}
      <Button type="submit" variant="primary" disabled={busy} onClick={enter}>
        Já confirmei
      </Button>
      <Button disabled={busy} onClick={resend} variant="ghost">
        Enviar outra vez
      </Button>
    </div>
  );
}
