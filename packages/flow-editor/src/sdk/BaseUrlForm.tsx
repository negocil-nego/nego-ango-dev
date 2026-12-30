"use client";

import { IconButton } from "@nego-ango/web-core";
import { useId } from "react";
import type { FormEvent } from "react";

interface BaseUrlFormProps {
  initial: string;
  busy: boolean;
  onSave: (baseUrl: string) => void;
  onCancel: () => void;
}

/** O baseUrl em edição, no mesmo formato do campo só de leitura. */
export function BaseUrlForm({ initial, busy, onSave, onCancel }: BaseUrlFormProps) {
  const id = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave(String(new FormData(event.currentTarget).get("baseUrl")));
  }

  return (
    <form
      onSubmit={submit}
      className="flex min-h-14 items-center gap-1 rounded-xl border border-line bg-paper py-1.5 pl-4 pr-1.5 focus-within:border-link focus-within:ring-1 focus-within:ring-link"
    >
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="text-xs font-medium text-muted">
          baseUrl
        </label>
        <input
          id={id}
          name="baseUrl"
          type="url"
          required
          autoFocus
          maxLength={500}
          defaultValue={initial}
          placeholder="https://"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            // Sem isto, o Escape fechava a janela toda.
            event.preventDefault();
            onCancel();
          }}
          className="block w-full bg-transparent py-0.5 font-mono text-xs outline-none!"
        />
      </div>
      <IconButton type="submit" icon="check" label="Guardar baseUrl" disabled={busy} />
      <IconButton icon="close" label="Cancelar" onClick={onCancel} />
    </form>
  );
}
