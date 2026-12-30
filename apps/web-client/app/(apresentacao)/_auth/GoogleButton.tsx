"use client";

import { Button, Notice } from "@nego-ango/web-core";
import { useEffect, useState } from "react";
import { chooseGoogleAccount, firebaseEnabled, hasCode, prepareFirebase } from "@/lib/firebase";
import { authErrorMessage, openSession } from "./session";

/** Serve para entrar e para criar conta: na primeira vez, o backend cria a conta. */
export function GoogleButton() {
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (firebaseEnabled) prepareFirebase();
  }, []);

  async function enter() {
    setSending(true);
    setError(undefined);
    try {
      await openSession(await chooseGoogleAccount());
    } catch (reason) {
      // Fechar a janela não é um erro.
      const closed = hasCode(reason, "auth/popup-closed-by-user", "auth/cancelled-popup-request");
      setError(closed ? undefined : authErrorMessage(reason));
      setSending(false);
    }
  }

  return (
    <div className="mb-5 flex flex-col gap-4">
      <Button type="button" disabled={sending} onClick={enter} className="auth-google">
        <svg aria-hidden viewBox="0 0 24 24" className="size-5">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 2.18 7.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38Z"
          />
        </svg>
        {sending ? "A entrar…" : "Continuar com o Google"}
      </Button>
      {error && <Notice>{error}</Notice>}
      <p className="flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        ou com o email
      </p>
    </div>
  );
}
