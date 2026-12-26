"use client";

import { errorMessage } from "@nego-ango/web-core";
import { useState } from "react";

/** Corre uma acção, guarda a mensagem de erro e evita cliques repetidos. */
export function useAction() {
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(undefined);
    try {
      await action();
      return true;
    } catch (reason) {
      setError(errorMessage(reason));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { run, error, busy };
}
