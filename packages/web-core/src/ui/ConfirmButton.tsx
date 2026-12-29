"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "./Button";

/** Pede um segundo clique antes de uma acção que não se pode desfazer. */
export function ConfirmButton({
  children,
  confirmLabel,
  onConfirm,
  disabled,
}: {
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <Button
      small
      variant="danger"
      disabled={disabled}
      onBlur={() => setAsking(false)}
      onClick={() => {
        if (asking) onConfirm();
        setAsking(!asking);
      }}
    >
      {asking ? confirmLabel : children}
    </Button>
  );
}
