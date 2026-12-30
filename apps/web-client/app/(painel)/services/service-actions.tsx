"use client";

import type { Service } from "@nego-ango/web-core";
import { Button, ConfirmButton } from "@nego-ango/web-core";

interface ServiceActionsProps {
  /** Fica por preencher enquanto o serviço está a ser criado. */
  service?: Service;
  onSubmit: () => void;
  onRemove: () => void;
}

/** Enviar para aprovação e eliminar, conforme o estado do serviço. */
export function ServiceActions({ service, onSubmit, onRemove }: ServiceActionsProps) {
  if (!service) return null;
  return (
    <>
      {service.status === "DRAFT" && (
        <Button variant="primary" onClick={onSubmit}>
          Enviar para aprovação
        </Button>
      )}
      {!service.published && service.status !== "IN_REVIEW" && (
        <ConfirmButton confirmLabel="Eliminar mesmo?" onConfirm={onRemove}>
          Eliminar
        </ConfirmButton>
      )}
    </>
  );
}
