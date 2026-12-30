"use client";

import { Button, CopyField, Notice, Panel } from "@nego-ango/web-core";

interface NewCredentialProps {
  apiKey: string;
  apiPassword: string;
  onDone: () => void;
}

/** Mostra a chave e a senha acabadas de criar. A senha não volta a aparecer. */
export function NewCredential({ apiKey, apiPassword, onDone }: NewCredentialProps) {
  return (
    <Panel className="flex flex-col gap-4 border-accent">
      <Notice tone="warn">Copie a senha agora. Não volta a ser mostrada.</Notice>
      <CopyField label="Chave da API" value={apiKey} />
      <CopyField label="Senha" value={apiPassword} />
      <Button className="self-start" onClick={onDone}>
        Já copiei
      </Button>
    </Panel>
  );
}
