"use client";

import { FlowView } from "@nego-ango/react";
import { Button, Dialog } from "@nego-ango/web-core";
import type { ComponentProps } from "react";

interface SdkPreviewProps {
  project: ComponentProps<typeof FlowView>["project"];
  onClose: () => void;
}

/**
 * Janela com o componente do SDK, por isso mostra as mesmas telas que o cliente final vai ver. Só
 * os serviços deslizam, sem barra: o título e o botão "Fechar" ficam sempre à vista.
 */
export function SdkPreview({ project, onClose }: SdkPreviewProps) {
  return (
    <Dialog title="Como aparece na aplicação" onClose={onClose}>
      {/* Sem o outline-none, a janela abre com o contorno de foco à volta de toda a área. */}
      <div
        tabIndex={-1}
        className="max-h-[calc(100dvh-14rem)] overflow-y-auto rounded-3xl border border-line outline-none! [scrollbar-width:none]"
      >
        <FlowView
          project={project}
          baseUrl={process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080"}
          onSubmit={async () => ({ submissionId: "pre-visualizacao" })}
          style={{ border: 0 }}
        />
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={onClose}>Fechar</Button>
      </div>
    </Dialog>
  );
}
