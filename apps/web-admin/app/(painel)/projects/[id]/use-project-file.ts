"use client";

import type { ProjectFile } from "@nego-ango/web-core";
import { api, forget, useApi } from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";

/** O que se aprova ou recusa nesta página: o projecto, um contrato ou os dados do dono. */
export interface Answerable {
  path: string;
  /** Para o título da janela de recusa. */
  name: string;
  /** Só nos documentos: o envio que está no ecrã, para o backend recusar se já houver outro. */
  revision?: number;
}

/** Lê o projecto e envia as respostas. Depois de cada uma, volta a ler tudo. */
export function useProjectFile(id: string) {
  const { data: project, error, mutate } = useApi<ProjectFile>(`/admin/projects/${id}`);
  const [rejecting, setRejecting] = useState<Answerable | null>(null);
  const action = useAction();

  const answer = ({ path, revision }: Answerable, result: "approve" | "reject", reason?: string) =>
    action.run(async () => {
      try {
        await api(`${path}/${result}`, "POST", { revision, reason });
      } finally {
        // Mesmo com erro, porque a causa mais comum é o ecrã estar desactualizado.
        await Promise.all([mutate(), forget("/admin/projects/totals")]);
      }
    });

  return {
    project,
    error,
    action,
    rejecting,
    approve: (item: Answerable) => void answer(item, "approve"),
    askReason: setRejecting,
    closeReject: () => setRejecting(null),
    reject: (reason: string) => {
      if (!rejecting) return;
      void answer(rejecting, "reject", reason).then((done) => {
        if (done) setRejecting(null);
      });
    },
  };
}
