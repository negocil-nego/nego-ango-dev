"use client";

import type { Submission } from "@nego-ango/web-core";
import { Dialog, IconButton, Notice, formatDate } from "@nego-ango/web-core";
import { StatusLabel } from "./statuses";

interface SubmissionDialogProps {
  submission: Submission;
  onClose: () => void;
}

/** Tudo o que se sabe de uma submissão: os valores, os metadados e o que aconteceu no webhook. */
export function SubmissionDialog({ submission, onClose }: SubmissionDialogProps) {
  const { serviceName, formName, webhookStatus, webhookAttempts, webhookError } = submission;
  return (
    <Dialog
      title={serviceName}
      onClose={onClose}
      actions={<IconButton icon="close" label="Fechar" onClick={onClose} />}
    >
      <div className="flex flex-col gap-5 text-sm">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
          <span>{formName}</span>
          <span>{formatDate(submission.createdAt)}</span>
          <span className="text-ink">
            <StatusLabel status={webhookStatus} />
          </span>
        </p>
        <Values title="Dados preenchidos" values={submission.values} />
        <Values title="Metadados" values={submission.metadata} />
        {webhookError && (
          <Notice>
            Último erro do webhook, em {webhookAttempts}{" "}
            {webhookAttempts === 1 ? "tentativa" : "tentativas"}: {webhookError}
          </Notice>
        )}
      </div>
    </Dialog>
  );
}

function Values({ title, values }: { title: string; values: Record<string, string> }) {
  const entries = Object.entries(values);
  if (entries.length === 0) return null;
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold text-muted">{title}</h3>
      <dl className="divide-y divide-line rounded-2xl border border-line">
        {entries.map(([key, value]) => (
          <div key={key} className="grid grid-cols-[2fr_3fr] gap-3 px-4 py-2.5">
            <dt className="min-w-0 break-words text-muted">{key}</dt>
            <dd className="min-w-0 break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
