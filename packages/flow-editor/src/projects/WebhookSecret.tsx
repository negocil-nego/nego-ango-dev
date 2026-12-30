"use client";

import { ConfirmButton, CopyField, Panel } from "@nego-ango/web-core";

/** O segredo que confirma que um webhook veio da plataforma. */
export function WebhookSecret({ secret, onRotate }: { secret: string; onRotate: () => void }) {
  return (
    <Panel className="flex flex-col gap-4">
      <CopyField label="Segredo do webhook" value={secret} />
      <p className="text-sm text-muted">
        Use-o no seu servidor para confirmar que o pedido veio da plataforma. Ao renovar, o segredo
        antigo deixa logo de servir.
      </p>
      <div>
        <ConfirmButton confirmLabel="Renovar mesmo?" onConfirm={onRotate}>
          Renovar segredo
        </ConfirmButton>
      </div>
    </Panel>
  );
}
