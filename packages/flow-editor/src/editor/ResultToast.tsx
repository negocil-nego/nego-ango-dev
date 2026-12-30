"use client";

import { Notice } from "@nego-ango/web-core";
import type { Result } from "./useDraft";

/** Diz, por cima do quadro, como correu guardar ou publicar. */
export function ResultToast({ result }: { result: Result | null }) {
  if (!result) return null;
  return (
    <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-md bg-surface shadow-lg">
      <Notice tone={result.tone}>{result.text}</Notice>
    </div>
  );
}
