"use client";

import type { DeadDelivery, Page } from "@nego-ango/web-core";
import {
  Button,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  api,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";

export function Deliveries() {
  const [page, setPage] = useState(0);
  const { data, error, mutate } = useApi<Page<DeadDelivery>>(`/admin/deliveries?page=${page}`);
  const canRetry = usePermissions().can("DELIVERIES_MANAGE");
  const action = useAction();

  return (
    <>
      <PageHeader
        title="Entregas falhadas"
        description="Webhooks que esgotaram as tentativas. Reenvie depois de o sistema do cliente voltar a responder."
        actions={<Button onClick={() => void mutate()}>Actualizar</Button>}
      />
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && <EmptyState title="Não há entregas falhadas" />}
      <ul className="flex flex-col gap-2">
        {data?.items.map((delivery) => (
          <li
            key={delivery.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-4 py-3"
          >
            <div className="mr-auto min-w-0">
              <p className="font-medium">
                {delivery.projectName}: {delivery.serviceName}
              </p>
              <p className="text-sm text-muted">
                {delivery.attempts} tentativas até {formatDate(delivery.updatedAt)}.{" "}
                {delivery.lastError}
              </p>
            </div>
            {canRetry && (
              <Button
                small
                disabled={action.busy}
                onClick={() =>
                  void action.run(async () => {
                    await api(`/admin/deliveries/${delivery.id}/retry`, "POST");
                    await mutate();
                  })
                }
              >
                Reenviar
              </Button>
            )}
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
}
