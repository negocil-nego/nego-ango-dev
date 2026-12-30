"use client";

import { useState } from "react";
import type { Project } from "@nego-ango/web-core";
import { Icon, floatingStrongClass } from "@nego-ango/web-core";
import { SdkDialog } from "./SdkDialog";

interface SdkButtonProps {
  project: Project;
  onProjectChange: (project: Project) => void;
}

/** Botão em destaque no quadro. Abre os valores que se copiam para o SDK. */
export function SdkButton(props: SdkButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={floatingStrongClass} onClick={() => setOpen(true)}>
        <Icon name="code" className="size-4 text-accent [[data-theme=dark]_&]:text-current" />
        SDKs
      </button>
      {open && <SdkDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}
