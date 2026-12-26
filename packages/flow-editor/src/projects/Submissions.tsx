"use client";

import { useState } from "react";
import type { DeliveryStatus, Page, Submission } from "@nego-ango/web-core";
import {
  Badge,
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";
import { useProjectId } from "./ProjectNav";

const statusLabels: Record<
  DeliveryStatus,
  { label: string; tone: "neutral" | "good" | "warn" | "bad" }
> = {
  PENDING: { label: "A enviar", tone: "neutral" },
  RETRYING: { label: "A repetir", tone: "warn" },
  DELIVERED: { label: "Entregue", tone: "good" },
  DEAD: { label: "Falhou", tone: "bad" },
  SKIPPED: { label: "Sem webhook", tone: "neutral" },
};

export function Submissions() {
  const projectId = useProjectId();
  const [page, setPage] = useState(0);
  const { data, error, mutate } = useApi<Page<Submission>>(
    `/client/projects/${projectId}/submissions?page=${page}`,
  );

  return (
    <>
      <PageHeader
        title="Submissões"
        description="Os formulários enviados pelos clientes finais, do mais recente para o mais antigo."
        actions={<Button onClick={() => void mutate()}>Actualizar</Button>}
      />
      {error && <Notice>{errorMessage(error)}</Notice>}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && (
        <EmptyState title="Ainda não há submissões">
          Aparecem aqui assim que alguém enviar um formulário através de um SDK.
        </EmptyState>
      )}
      <ul className="flex flex-col gap-2">
        {data?.items.map((submission) => {
          const { label, tone } = statusLabels[submission.webhookStatus];
          return (
            <li key={submission.id} className="rounded-lg border border-line bg-surface">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                  <span className="font-medium">{submission.serviceName}</span>
                  <span className="text-muted">{submission.formName}</span>
                  <span className="ml-auto text-xs text-muted">
                    {formatDate(submission.createdAt)}
                  </span>
                  <Badge tone={tone}>{label}</Badge>
                </summary>
                <div className="grid gap-4 border-t border-line px-4 py-3 text-sm sm:grid-cols-2">
                  <Values title="Valores" values={submission.values} />
                  <Values title="Metadados" values={submission.metadata} />
                  {submission.webhookError && (
                    <p className="text-danger sm:col-span-2">
                      Último erro do webhook, em {submission.webhookAttempts} tentativas:{" "}
                      {submission.webhookError}
                    </p>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
}

function Values({ title, values }: { title: string; values: Record<string, string> }) {
  const entries = Object.entries(values);
  if (entries.length === 0) return null;
  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold text-muted">{title}</h3>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {entries.map(([key, value]) => (
          <div key={key} className="contents">
            <dt className="text-muted">{key}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
