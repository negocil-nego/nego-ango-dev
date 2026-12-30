"use client";

import type { ReactNode } from "react";
import type { Submission } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import { ServiceTile } from "./ServiceTile";
import { StatusLabel } from "./statuses";
import { timeAgo } from "./time-ago";

interface SubmissionTableProps {
  submissions: Submission[];
  /** Os logótipos actuais, pelo id do serviço. */
  logos: Map<string, string | null>;
  onOpen: (submission: Submission) => void;
}

/** Uma submissão por linha. A linha toda é clicável, mas quem usa o teclado chega ao nome do serviço. */
export function SubmissionTable({ submissions, logos, onOpen }: SubmissionTableProps) {
  return (
    <div className="overflow-x-auto">
      <table aria-label="Submissões" className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
          <tr>
            <Head>Serviço</Head>
            <Head>Formulário</Head>
            <Head>Dados</Head>
            <Head>Data</Head>
            <Head>Estado</Head>
          </tr>
        </thead>
        <tbody>
          {submissions.map((submission) => (
            <tr
              key={submission.id}
              onClick={() => onOpen(submission)}
              className="cursor-pointer border-b border-line transition last:border-0 odd:bg-paper/50 hover:bg-accent-soft"
            >
              <Cell>
                <span className="flex items-center gap-3">
                  <ServiceTile logo={logos.get(submission.serviceId)} />
                  <button type="button" aria-haspopup="dialog" className="text-left font-semibold">
                    {submission.serviceName}
                  </button>
                </span>
              </Cell>
              <Cell>{submission.formName}</Cell>
              <Cell>
                <span className="block max-w-48 truncate text-muted">
                  {Object.values(submission.values).filter(Boolean).join(" · ") || "Sem dados"}
                </span>
              </Cell>
              <Cell>
                <time
                  dateTime={submission.createdAt}
                  title={formatDate(submission.createdAt)}
                  className="whitespace-nowrap"
                >
                  {timeAgo(submission.createdAt)}
                </time>
              </Cell>
              <Cell>
                <StatusLabel status={submission.webhookStatus} />
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Head({ children }: { children: ReactNode }) {
  return <th className="whitespace-nowrap px-3 py-4 font-medium first:pl-6 last:pr-6">{children}</th>;
}

function Cell({ children }: { children: ReactNode }) {
  return <td className="px-3 py-3 first:pl-6 last:pr-6">{children}</td>;
}
