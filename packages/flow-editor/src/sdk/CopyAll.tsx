"use client";

import type { Credential, Project } from "@nego-ango/web-core";
import { CopyButton } from "@nego-ango/web-core";
import { backendUrl } from "./backend-url";
import { freshPassword } from "./fresh-passwords";

interface CopyAllProps {
  project: Project;
  credential: Credential | undefined;
  /** Recebe a frase a mostrar depois de copiar. */
  onCopied: (message: string) => void;
}

/** Copia todos os valores à vista, um por linha. Uma senha escondida fica de fora. */
export function CopyAll({ project, credential, onCopied }: CopyAllProps) {
  const password = credential && freshPassword(credential.id);
  const values = {
    projectId: project.sdkId,
    ...(credential && { apiKey: credential.apiKey }),
    ...(password && { apiPassword: password }),
    baseUrl: project.baseUrl ?? backendUrl,
  };
  const text = Object.entries(values)
    .map(([name, value]) => `${name}: ${value}`)
    .join("\n");

  return (
    <CopyButton
      icon="copy-all"
      label="Copiar tudo"
      value={text}
      onCopied={() =>
        onCopied(
          password
            ? "Os quatro valores foram copiados."
            : "Copiado sem a apiPassword, que está escondida. Troque-a para a incluir.",
        )
      }
    />
  );
}
