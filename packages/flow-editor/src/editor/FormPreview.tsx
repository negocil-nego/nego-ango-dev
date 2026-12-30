"use client";

import type { FormDefinition } from "@nego-ango/web-core";
import { Button } from "@nego-ango/web-core";
import { useState } from "react";
import { SdkPreview } from "./SdkPreview";

/** Botão que abre os formulários no SDK, para experimentar as dependências antes de guardar. */
export function FormPreview({
  name,
  logo,
  forms,
}: {
  name: string;
  logo?: string | null;
  forms: FormDefinition[];
}) {
  const [open, setOpen] = useState(false);
  const service = { id: "servico", name: name || "Serviço sem nome", logo, testMode: false, forms };
  return (
    <>
      <Button small className="self-start" onClick={() => setOpen(true)}>
        Experimentar
      </Button>
      {open && (
        <SdkPreview
          project={{
            id: "pre-visualizacao",
            name: "Pré-visualização",
            groups: [{ id: "grupo", name: "Serviços", services: [service] }],
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
