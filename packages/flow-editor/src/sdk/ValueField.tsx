"use client";

import { useState } from "react";
import { Badge, ConfirmBar, CopyField, IconButton, Notice } from "@nego-ango/web-core";
import { useAction } from "./useAction";

interface ValueFieldProps {
  label: string;
  value: string | null;
  hint?: string;
  enabled: boolean;
  /** O que se desactiva, por exemplo "apiKey e apiPassword". */
  toggles: string;
  onRotate: () => Promise<void>;
  onToggle: () => Promise<void>;
}

/** Um valor dos SDKs, com os botões de copiar, trocar e desactivar. */
export function ValueField(props: ValueFieldProps) {
  const { label, value, hint, enabled, toggles, onRotate, onToggle } = props;
  const { busy, failure, run } = useAction();
  const [asking, setAsking] = useState<"rotate" | "disable" | null>(null);
  const rotating = asking === "rotate";

  function confirm() {
    setAsking(null);
    void run(rotating ? onRotate : onToggle);
  }

  return (
    <div>
      <CopyField
        label={label}
        value={value}
        hint={hint}
        badge={!enabled && <Badge tone="bad">Desactivado</Badge>}
        actions={
          <>
            <IconButton
              icon="rotate"
              label={`Trocar ${label}`}
              disabled={busy}
              onClick={() => setAsking("rotate")}
            />
            <IconButton
              icon={enabled ? "block" : "power"}
              label={`${enabled ? "Desactivar" : "Activar"} ${toggles}`}
              danger={enabled}
              disabled={busy}
              onClick={() => (enabled ? setAsking("disable") : void run(onToggle))}
            />
          </>
        }
      />
      {asking && (
        <ConfirmBar
          question={`${rotating ? `Trocar ${label}` : `Desactivar ${toggles}`}? Pára logo as aplicações que usam o valor actual.`}
          confirmLabel={rotating ? "Trocar" : "Desactivar"}
          onConfirm={confirm}
          onCancel={() => setAsking(null)}
        />
      )}
      {failure && <Notice>{failure}</Notice>}
    </div>
  );
}
