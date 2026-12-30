"use client";

import type { Service } from "@nego-ango/web-core";
import { Button, ConfirmButton } from "@nego-ango/web-core";
import Link from "next/link";

export interface ServiceActionsProps {
  canManage: boolean;
  busy: boolean;
  onChange: (service: Service, change: "suspend" | "resume") => void;
}

/** O nome abre o editor. Os serviços dos clientes só o dono os altera. */
export function ServiceName({ service, className }: { service: Service; className: string }) {
  if (service.ownerName) return <span className="font-medium">{service.name}</span>;
  return (
    <Link href={`/services/${service.id}`} className={className}>
      {service.name}
    </Link>
  );
}

/** O `relative` põe o botão por cima da ligação que ocupa o cartão ou a linha. */
export function SuspendButton({ service, canManage, busy, onChange }: ServiceActionsProps & { service: Service }) {
  if (!service.published || !canManage) return null;
  return (
    <span className="relative">
      {service.suspended ? (
        <Button small disabled={busy} onClick={() => onChange(service, "resume")}>
          Repor
        </Button>
      ) : (
        <ConfirmButton
          confirmLabel="Suspender mesmo?"
          disabled={busy}
          onConfirm={() => onChange(service, "suspend")}
        >
          Suspender
        </ConfirmButton>
      )}
    </span>
  );
}
