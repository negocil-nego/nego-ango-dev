"use client";

import { useState } from "react";
import { errorMessage, fieldErrorsOf } from "@nego-ango/web-core";

/** Corre um pedido de cada vez e guarda o erro, se houver. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string>();

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setFailure(undefined);
    try {
      await action();
    } catch (reason) {
      // Uma mensagem de campo diz mais do que a geral.
      setFailure(Object.values(fieldErrorsOf(reason))[0] ?? errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return { busy, failure, run };
}
