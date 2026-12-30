"use client";

import type { DeliveryStatus, Submission } from "@nego-ango/web-core";
import { Badge, formatDate } from "@nego-ango/web-core";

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

/** Uma submissão. Abre para mostrar os valores e o erro do webhook. */
export function SubmissionItem({ submission }: { submission: Submission }) {
  const { label, tone } = statusLabels[submission.webhookStatus];
  return (
    <li className="rounded-lg border border-line bg-surface">
      <details>
        <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
          <span className="font-medium">{submission.serviceName}</span>
          <span className="text-muted">{submission.formName}</span>
          <span className="ml-auto text-xs text-muted">{formatDate(submission.createdAt)}</span>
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
