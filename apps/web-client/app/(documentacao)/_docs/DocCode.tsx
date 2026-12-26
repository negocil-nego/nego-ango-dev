"use client";

import { useState } from "react";
import { Code } from "../../_site/Code";

/** Bloco de código com o nome do ficheiro e um botão para copiar. Escuro nos dois modos. */
export function DocCode({ file, code }: { file: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="site-dark my-5 min-w-0 rounded-xl border border-line bg-paper">
      <div className="flex items-center justify-between border-b border-line py-1.5 pl-5 pr-2 text-xs text-muted">
        <span className="font-mono">{file}</span>
        <button
          type="button"
          onClick={() => void copy()}
          className="rounded-md px-3 py-1.5 hover:bg-accent-soft hover:text-ink"
        >
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <Code code={code} label={`Código de ${file}`} />
    </div>
  );
}
