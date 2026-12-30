"use client";

import { useEffect, useState } from "react";
import { IconButton } from "./IconButton";
import type { IconName } from "./Icon";

interface CopyButtonProps {
  label: string;
  value: string;
  icon?: IconName;
  onCopied?: () => void;
}

/** Copia o valor e mostra um visto durante dois segundos. */
export function CopyButton({ label, value, icon = "copy", onCopied }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    onCopied?.();
  }

  return (
    <>
      <IconButton icon={copied ? "check" : icon} label={label} onClick={() => void copy()} />
      <span role="status" className="sr-only">
        {copied && "Copiado"}
      </span>
    </>
  );
}
