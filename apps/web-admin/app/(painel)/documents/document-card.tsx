"use client";

import type { ReviewStatus } from "@nego-ango/web-core";
import { Button, Panel, formatDate } from "@nego-ango/web-core";
import type { ReactNode } from "react";

export interface Reviewable {
  id: string;
  status: ReviewStatus;
  revision: number;
  rejectionReason: string | null;
  submittedAt: string;
}

interface DocumentCardProps {
  item: Reviewable;
  title: string;
  subtitle: string;
  canAnswer: boolean;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
  /** Os documentos a consultar. */
  children: ReactNode;
}

/** Um pedido, com os documentos e os botões da resposta. */
export function DocumentCard(props: DocumentCardProps) {
  const { item, title, subtitle, canAnswer, busy, onApprove, onReject, children } = props;
  return (
    <Panel className="flex flex-wrap items-start gap-4">
      <div className="mr-auto min-w-0">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm text-muted">
          {subtitle}. Enviado em {formatDate(item.submittedAt)}.
        </p>
        <div className="mt-3 text-xs text-muted">{children}</div>
        {item.rejectionReason && (
          <p className="mt-2 text-sm text-danger">Motivo: {item.rejectionReason}</p>
        )}
      </div>
      {canAnswer && item.status === "IN_REVIEW" && (
        <Button variant="primary" disabled={busy} onClick={onApprove}>
          Aprovar
        </Button>
      )}
      {canAnswer && item.status !== "REJECTED" && (
        <Button variant="danger" disabled={busy} onClick={onReject}>
          {item.status === "APPROVED" ? "Retirar aprovação" : "Rejeitar"}
        </Button>
      )}
    </Panel>
  );
}
