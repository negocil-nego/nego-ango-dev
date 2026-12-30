"use client";

import type { ProjectServiceEntry } from "@nego-ango/web-core";
import { Badge, DocumentLink } from "@nego-ango/web-core";
import { LogoBox } from "../../_ui/logo-box";
import { ReviewActions } from "./review-actions";
import type { Answerable } from "./use-project-file";

interface ServiceItemProps {
  entry: ProjectServiceEntry;
  busy: boolean;
  onApprove: (item: Answerable) => void;
  onReject: (item: Answerable) => void;
}

export function ServiceItem({ entry, ...answers }: ServiceItemProps) {
  const { service, needsContract, contract } = entry;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-line bg-surface p-3">
      <LogoBox logo={service.logo} />
      <div className="min-w-32 flex-1">
        <p className="truncate font-medium">{service.name}</p>
        {contract && <DocumentLink document={contract.document} />}
        {contract?.rejectionReason && (
          <p className="text-xs text-danger">Motivo: {contract.rejectionReason}</p>
        )}
      </div>
      {contract ? (
        <ReviewActions
          item={{
            path: `/admin/contracts/${contract.id}`,
            name: `contrato com ${service.name}`,
            revision: contract.revision,
          }}
          status={contract.status}
          {...answers}
        />
      ) : (
        <Badge tone={needsContract ? "bad" : "neutral"}>
          {needsContract ? "Contrato por enviar" : "Não precisa de contrato"}
        </Badge>
      )}
    </li>
  );
}
