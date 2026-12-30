"use client";

import type { SubmissionSummary } from "@nego-ango/web-core";
import { Notice, errorMessage, useApi } from "@nego-ango/web-core";
import { useProjectId } from "../projects/ProjectNav";
import { SubmissionList } from "./SubmissionList";
import { SummaryCards } from "./SummaryCards";
import "./submissions.css";

/**
 * A página de submissões: o resumo ao lado e a tabela no centro. Segue a largura que tiver,
 * e não a do ecrã, por isso numa página estreita o resumo passa para cima da tabela.
 */
export function Submissions() {
  const path = `/client/projects/${useProjectId()}/submissions`;
  const { data: summary, error, mutate } = useApi<SubmissionSummary>(`${path}/summary`);

  return (
    <div className="submissions @container">
      <div className="grid gap-4 @5xl:grid-cols-[19rem_minmax(0,1fr)]">
        {summary ? (
          <SummaryCards summary={summary} />
        ) : (
          <div>{error && <Notice>{errorMessage(error)}</Notice>}</div>
        )}
        <SubmissionList
          path={path}
          services={summary?.services ?? []}
          onRefresh={() => void mutate()}
        />
      </div>
    </div>
  );
}
