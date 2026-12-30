"use client";

import type { PublisherKind } from "@nego-ango/web-core";

const kinds: { value: PublisherKind; label: string }[] = [
  { value: "PERSON", label: "Pessoa" },
  { value: "COMPANY", label: "Empresa" },
];

interface KindChoiceProps {
  value: PublisherKind;
  onChange: (kind: PublisherKind) => void;
}

/** A primeira pergunta: pessoa ou empresa. São os botões segmentados do Material Design. */
export function KindChoice({ value, onChange }: KindChoiceProps) {
  return (
    <fieldset className="grid grid-cols-2 overflow-hidden rounded-full border border-line">
      <legend className="sr-only">Quem publica</legend>
      {kinds.map((kind) => (
        <label
          key={kind.value}
          className="flex h-10 cursor-pointer items-center justify-center text-sm font-medium hover:bg-accent-soft has-checked:bg-accent has-checked:text-accent-ink has-focus-visible:underline"
        >
          <input
            type="radio"
            name="kind"
            className="sr-only"
            checked={value === kind.value}
            onChange={() => onChange(kind.value)}
          />
          {kind.label}
        </label>
      ))}
    </fieldset>
  );
}
