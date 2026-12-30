"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

/** Usa o dialog do browser, que já trata do foco e da tecla Escape. */
export function Dialog({
  title,
  actions,
  onClose,
  children,
}: {
  title: string;
  /** Botões de ícone à direita do título. */
  actions?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-full max-w-lg rounded-[28px] border border-line bg-surface p-6 text-ink backdrop:bg-black/40"
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <h2 id={titleId} className="text-lg font-semibold">
          {title}
        </h2>
        {actions && <div className="-my-2 -mr-2 flex">{actions}</div>}
      </header>
      {children}
    </dialog>
  );
}
