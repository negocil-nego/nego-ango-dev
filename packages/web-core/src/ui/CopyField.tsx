"use client";

import type { ReactNode } from "react";
import { CopyButton } from "./CopyButton";

interface CopyFieldProps {
  label: string;
  /** Nulo quando o valor existe mas já não pode ser mostrado. */
  value: string | null;
  hint?: string;
  /** Ao lado do nome, por exemplo o estado. */
  badge?: ReactNode;
  /** Mais botões de ícone, depois do de copiar. */
  actions?: ReactNode;
}

/** Um valor só de leitura, no formato dos campos do Material Design: nome em cima, botões dentro. */
export function CopyField({ label, value, hint, badge, actions }: CopyFieldProps) {
  return (
    <div>
      <div className="flex min-h-14 items-center gap-1 rounded-xl border border-line bg-paper py-1.5 pl-4 pr-1.5">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-medium text-muted">{label}</p>
            {badge}
          </div>
          <code className="block overflow-x-auto whitespace-nowrap py-0.5 text-xs [scrollbar-width:none]">
            {value ?? <span className="text-muted">••••••••••••••••</span>}
          </code>
        </div>
        {value !== null && <CopyButton label={`Copiar ${label}`} value={value} />}
        {actions}
      </div>
      {hint && <p className="mt-1.5 px-4 text-xs text-muted">{hint}</p>}
    </div>
  );
}
