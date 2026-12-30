"use client";

import type { Credential } from "@nego-ango/web-core";
import { Badge, ConfirmButton, formatDate } from "@nego-ango/web-core";

interface CredentialRowProps {
  credential: Credential;
  onRevoke: () => void;
}

export function CredentialRow({ credential, onRevoke }: CredentialRowProps) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-4 py-3">
      <span className="font-medium">{credential.name}</span>
      <code className="text-xs text-muted">{credential.apiKey}</code>
      <span className="ml-auto text-xs text-muted">{formatDate(credential.createdAt)}</span>
      {credential.revokedAt ? (
        <Badge tone="bad">Revogada</Badge>
      ) : (
        <ConfirmButton confirmLabel="Revogar mesmo?" onConfirm={onRevoke}>
          Revogar
        </ConfirmButton>
      )}
    </li>
  );
}
