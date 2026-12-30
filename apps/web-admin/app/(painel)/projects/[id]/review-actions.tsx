"use client";

import type { ReviewStatus } from "@nego-ango/web-core";
import { Badge, IconButton } from "@nego-ango/web-core";
import { usePermissions } from "../../_shell/use-permissions";
import type { Answerable } from "./use-project-file";

const badges = {
  IN_REVIEW: { label: "Por aprovar", tone: "warn" },
  APPROVED: { label: "Aprovado", tone: "good" },
  REJECTED: { label: "Recusado", tone: "bad" },
} as const;

interface ReviewActionsProps {
  item: Answerable;
  status: ReviewStatus;
  busy: boolean;
  onApprove: (item: Answerable) => void;
  onReject: (item: Answerable) => void;
}

/** O estado de um documento e a resposta. Um documento recusado só volta a análise quando o dono envia outro. */
export function ReviewActions({ item, status, busy, onApprove, onReject }: ReviewActionsProps) {
  // Só os documentos e os contratos passam por aqui.
  const canAnswer = usePermissions().can("DOCUMENTS_MANAGE");
  const { label, tone } = badges[status];
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <Badge tone={tone}>{label}</Badge>
      {canAnswer && status === "IN_REVIEW" && (
        <IconButton
          fill="accent"
          icon="check"
          label={`Aprovar: ${item.name}`}
          disabled={busy}
          onClick={() => onApprove(item)}
        />
      )}
      {canAnswer && status !== "REJECTED" && (
        <IconButton
          fill="danger"
          icon="close"
          label={`${status === "APPROVED" ? "Retirar aprovação" : "Recusar"}: ${item.name}`}
          disabled={busy}
          onClick={() => onReject(item)}
        />
      )}
    </span>
  );
}
