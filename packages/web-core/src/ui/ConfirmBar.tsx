"use client";

import { Button } from "./Button";

interface ConfirmBarProps {
  question: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** A confirmação de um botão de ícone. Tem texto, para se perceber o que vai acontecer. */
export function ConfirmBar({ question, confirmLabel, onConfirm, onCancel }: ConfirmBarProps) {
  return (
    <div
      role="alert"
      className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-danger-soft py-1.5 pl-4 pr-2 text-sm"
    >
      <p className="min-w-48 flex-1">{question}</p>
      <div className="ml-auto flex gap-1">
        <Button small variant="ghost" className="rounded-full!" onClick={onCancel}>
          Cancelar
        </Button>
        <Button small variant="ghost" className="rounded-full! text-danger!" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
