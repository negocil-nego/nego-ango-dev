"use client";

import type { AuditAction, AuditEntry, Page } from "@nego-ango/web-core";
import {
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";

const actionLabels: Record<AuditAction, string> = {
  GROUP_CREATED: "criou o grupo",
  GROUP_UPDATED: "alterou o grupo",
  GROUP_DELETED: "eliminou o grupo",
  FORM_CREATED: "criou o formulário",
  FORM_UPDATED: "alterou o formulário",
  FORM_DELETED: "eliminou o formulário",
  SERVICE_CREATED: "criou o serviço",
  SERVICE_UPDATED: "alterou o serviço",
  SERVICE_APPROVED: "aprovou o serviço",
  SERVICE_REJECTED: "rejeitou o serviço",
  SERVICE_SUSPENDED: "suspendeu o serviço",
  SERVICE_RESUMED: "repôs o serviço",
  CONTRACT_APPROVED: "aprovou o contrato",
  CONTRACT_REJECTED: "recusou o contrato",
  PROFILE_APPROVED: "aprovou os dados de",
  PROFILE_REJECTED: "recusou os dados de",
  PROJECT_APPROVED: "aprovou o projecto",
  PROJECT_REJECTED: "recusou o projecto",
  USER_CREATED: "criou a conta de",
  USER_ACCESS_CHANGED: "mudou o acesso de",
  ROLE_CREATED: "criou o cargo",
  ROLE_UPDATED: "alterou o cargo",
  ROLE_DELETED: "eliminou o cargo",
  DELIVERY_RETRIED: "reenviou a entrega",
};

export function AuditLog() {
  const [page, setPage] = useState(0);
  const { data, error } = useApi<Page<AuditEntry>>(`/admin/audit?page=${page}`);

  return (
    <>
      <PageHeader title="Auditoria" description="O que cada administrador alterou." />
      {error && <Notice>{errorMessage(error)}</Notice>}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && <EmptyState title="Ainda não há alterações registadas" />}
      <ul className="flex flex-col">
        {data?.items.map((entry) => (
          <li
            key={entry.id}
            className="flex flex-wrap justify-between gap-x-4 border-b border-line py-3 text-sm"
          >
            <span>
              {entry.userName} {actionLabels[entry.action]}{" "}
              <span className="font-medium">{entry.target}</span>
            </span>
            <span className="text-muted">{formatDate(entry.createdAt)}</span>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
}
