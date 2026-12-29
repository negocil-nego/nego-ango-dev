"use client";

import { useState } from "react";

/** As opções de um campo do tipo lista, uma por linha. */
export function OptionsField({
  initial,
  onChange,
}: {
  initial: string;
  onChange: (labels: string[]) => void;
}) {
  // O texto fica aqui, para não perder as linhas vazias enquanto se escreve.
  const [text, setText] = useState(initial);
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      Opções, uma por linha
      <textarea
        rows={4}
        value={text}
        className="rounded-md border border-line bg-surface px-3 py-2 font-normal"
        onChange={(event) => {
          setText(event.target.value);
          const labels = event.target.value.split("\n").map((label) => label.trim());
          onChange([...new Set(labels.filter(Boolean))]);
        }}
      />
    </label>
  );
}
