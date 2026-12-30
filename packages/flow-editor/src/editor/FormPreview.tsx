"use client";

import { FlowView } from "@nego-ango/react";
import type { FormDefinition } from "@nego-ango/web-core";
import { Button, Dialog } from "@nego-ango/web-core";
import { useState } from "react";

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
  const service = { id: "servico", name: name || "Serviço sem nome", logo, forms };
  return (
    <>
      <Button small className="self-start" onClick={() => setOpen(true)}>
        Experimentar
      </Button>
      {open && (
        <Dialog title="Como aparece na aplicação" onClose={() => setOpen(false)}>
          <FlowView
            project={{
              id: "pre-visualizacao",
              name: "Pré-visualização",
              groups: [{ id: "grupo", name: "Serviços", services: [service] }],
            }}
            baseUrl={process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080"}
            onSubmit={async () => ({ submissionId: "pre-visualizacao" })}
          />
          <div className="mt-6 flex justify-end">
            <Button onClick={() => setOpen(false)}>Fechar</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
