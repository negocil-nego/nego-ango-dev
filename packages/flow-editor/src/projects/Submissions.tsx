"use client";

import { useState } from "react";
import type { Page, Submission } from "@nego-ango/web-core";
import {
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { useProjectId } from "./ProjectNav";
import { SubmissionItem } from "./SubmissionItem";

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
        {data?.items.map((submission) => (
          <SubmissionItem key={submission.id} submission={submission} />
        ))}
      </ul>
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
}
