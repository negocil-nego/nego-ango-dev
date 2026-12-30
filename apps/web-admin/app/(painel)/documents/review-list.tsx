"use client";

import type { Page, ReviewStatus } from "@nego-ango/web-core";
import {
  EmptyState,
  Loading,
  Notice,
  Pagination,
  api,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import type { ReactNode } from "react";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";
import { RejectDialog } from "../_ui/reject-dialog";
import { DocumentCard } from "./document-card";
import type { Reviewable } from "./document-card";

interface ReviewListProps<T> {
  path: string;
  status: ReviewStatus;
  title: (item: T) => string;
  subtitle: (item: T) => string;
  documents: (item: T) => ReactNode;
}

/** Uma lista de pedidos, com as respostas. Serve para os contratos e para os dados de quem publica. */
export function ReviewList<T extends Reviewable>(props: ReviewListProps<T>) {
  const { path, status, title, subtitle, documents } = props;
  const [page, setPage] = useState(0);
  const { data, error, mutate } = useApi<Page<T>>(`${path}?status=${status}&page=${page}`);
  const [rejecting, setRejecting] = useState<T | null>(null);
  const canAnswer = usePermissions().can("DOCUMENTS_MANAGE");
  const action = useAction();

  /** Leva a revisão que está no ecrã, para o backend recusar se o documento já for outro. */
  async function answer(item: T, result: "approve" | "reject", reason?: string) {
    const done = await action.run(async () => {
      await api(`${path}/${item.id}/${result}`, "POST", { revision: item.revision, reason });
      await mutate();
    });
    if (done) setRejecting(null);
  }

  return (
    <>
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && <EmptyState title="Não há nada nesta lista" />}
      <ul className="mt-4 flex flex-col gap-3">
        {data?.items.map((item) => (
          <li key={item.id}>
            <DocumentCard
              item={item}
              title={title(item)}
              subtitle={subtitle(item)}
              canAnswer={canAnswer}
              busy={action.busy}
              onApprove={() => void answer(item, "approve")}
              onReject={() => setRejecting(item)}
            >
              {documents(item)}
            </DocumentCard>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      {rejecting && (
        <RejectDialog
          name={title(rejecting)}
          busy={action.busy}
          error={action.error}
          onReject={(reason) => void answer(rejecting, "reject", reason)}
          onClose={() => setRejecting(null)}
        />
      )}
    </>
  );
}
