"use client";

import type { Credential } from "@nego-ango/web-core";
import { ValueField } from "./ValueField";
import { freshPassword } from "./fresh-passwords";
import type { CredentialAction } from "./useCredentials";

interface CredentialFieldsProps {
  credential: Credential;
  onChange: (id: string, action: CredentialAction) => Promise<void>;
}

/** A apiKey e a apiPassword de uma credencial. Trocam-se em separado, mas desactivam-se juntas. */
export function CredentialFields({ credential, onChange }: CredentialFieldsProps) {
  const { id, apiKey, revokedAt } = credential;
  const password = freshPassword(id);
  const shared = {
    enabled: !revokedAt,
    toggles: "apiKey e apiPassword",
    onToggle: () => onChange(id, revokedAt ? "enable" : "disable"),
  };

  return (
    <div className="flex flex-col gap-3">
      <ValueField
        label="apiKey"
        value={apiKey}
        onRotate={() => onChange(id, "rotate-key")}
        {...shared}
      />
      <ValueField
        label="apiPassword"
        value={password ?? null}
        hint={
          password
            ? "Copie-a agora. Não volta a ser mostrada depois de recarregar ou fechar a página."
            : "Só é mostrada quando é gerada. Se a perdeu, troque-a por uma nova."
        }
        onRotate={() => onChange(id, "rotate-password")}
        {...shared}
      />
    </div>
  );
}
