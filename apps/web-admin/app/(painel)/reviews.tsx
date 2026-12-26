"use client";

import type { Service } from "@nego-ango/web-core";
import {
  Button,
  Dialog,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Panel,
  ServiceLogo,
  api,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";

const typeLabels = { text: "texto", number: "número", amount: "valor", select: "lista" };

export function Reviews() {
  const { data: services, error, mutate } = useApi<Service[]>("/admin/reviews");
  const [rejecting, setRejecting] = useState<Service | null>(null);
  const action = useAction();

  return (
    <>
      <PageHeader
        title="Aprovações"
        description="Serviços criados por clientes, à espera de resposta. Os mais antigos aparecem primeiro."
      />
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!services && !error && <Loading />}
      {services?.length === 0 && <EmptyState title="Não há serviços à espera de aprovação" />}
      <ul className="mt-4 flex flex-col gap-4">
        {services?.map((service) => (
          <li key={service.id}>
            <Panel className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-4">
                {service.logo && (
                  <span className="flex h-12 w-20 items-center justify-center rounded bg-white p-1">
                    <ServiceLogo logo={service.logo} className="max-h-full max-w-full" />
                  </span>
                )}
                <div className="mr-auto">
                  <h2 className="font-semibold">{service.name}</h2>
                  <p className="text-sm text-muted">
                    {service.groupName}, por {service.ownerName}
                    {service.submittedAt && `, em ${formatDate(service.submittedAt)}`}
                    {service.published && ". Altera um serviço já aprovado."}
                  </p>
                </div>
                <Button
                  variant="primary"
                  disabled={action.busy}
                  onClick={() =>
                    void action.run(async () => {
                      await api(`/admin/services/${service.id}/approve`, "POST");
                      await mutate();
                    })
                  }
                >
                  Aprovar
                </Button>
                <Button variant="danger" onClick={() => setRejecting(service)}>
                  Rejeitar
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {service.forms.map((form) => (
                  <div key={form.id} className="rounded-md bg-paper p-3 text-sm">
                    <p className="mb-1 font-medium">{form.name}</p>
                    <ul>
                      {form.fields.map((field) => (
                        <li key={field.id}>
                          {field.name}{" "}
                          <span className="text-muted">
                            ({typeLabels[field.type]}
                            {!field.required && ", opcional"})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Panel>
          </li>
        ))}
      </ul>
      {rejecting && (
        <Dialog title={`Rejeitar ${rejecting.name}`} onClose={() => setRejecting(null)}>
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const reason = new FormData(event.currentTarget).get("reason");
              void action
                .run(async () => {
                  await api(`/admin/services/${rejecting.id}/reject`, "POST", { reason });
                  await mutate();
                })
                .then((done) => done && setRejecting(null));
            }}
          >
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Motivo, que o cliente vai ler
              <textarea
                name="reason"
                rows={4}
                required
                maxLength={500}
                className="rounded-md border border-line bg-surface px-3 py-2 font-normal"
              />
            </label>
            {action.error && <Notice>{action.error}</Notice>}
            <div className="flex justify-end gap-2">
              <Button onClick={() => setRejecting(null)}>Cancelar</Button>
              <Button type="submit" variant="danger" disabled={action.busy}>
                Rejeitar
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}
