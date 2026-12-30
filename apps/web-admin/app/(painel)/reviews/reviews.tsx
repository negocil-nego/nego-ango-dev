"use client";

import type { Service } from "@nego-ango/web-core";
import {
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  api,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";
import { RejectDialog } from "../_ui/reject-dialog";
import { ReviewCard } from "./review-card";

export function Reviews() {
  const { data: services, error, mutate } = useApi<Service[]>("/admin/reviews");
  const [rejecting, setRejecting] = useState<Service | null>(null);
  const canAnswer = usePermissions().can("REVIEWS_MANAGE");
  const action = useAction();

  const approve = (service: Service) =>
    action.run(async () => {
      await api(`/admin/services/${service.id}/approve`, "POST");
      await mutate();
    });

  async function reject(service: Service, reason: string) {
    const done = await action.run(async () => {
      await api(`/admin/services/${service.id}/reject`, "POST", { reason });
      await mutate();
    });
    if (done) setRejecting(null);
  }

  return (
    <>
      <PageHeader
        title="Serviços de clientes"
        description="Serviços criados por clientes, à espera de resposta. Os mais antigos aparecem primeiro."
      />
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!services && !error && <Loading />}
      {services?.length === 0 && <EmptyState title="Não há serviços à espera de aprovação" />}
      <ul className="mt-4 flex flex-col gap-4">
        {services?.map((service) => (
          <li key={service.id}>
            <ReviewCard
              service={service}
              canAnswer={canAnswer}
              busy={action.busy}
              onApprove={() => void approve(service)}
              onReject={() => setRejecting(service)}
            />
          </li>
        ))}
      </ul>
      {rejecting && (
        <RejectDialog
          name={rejecting.name}
          busy={action.busy}
          error={action.error}
          onReject={(reason) => void reject(rejecting, reason)}
          onClose={() => setRejecting(null)}
        />
      )}
    </>
  );
}
