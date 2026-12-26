"use client";

import type { Catalog, Service, ServiceInput } from "@nego-ango/web-core";
import {
  Button,
  ConfirmButton,
  Loading,
  Notice,
  PageHeader,
  Panel,
  ServiceBadges,
  ServiceEditor,
  api,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

/** Serve para criar (sem id no endereço) e para alterar um serviço. */
export function ServiceScreen() {
  const { id } = useParams<{ id?: string }>();
  const router = useRouter();
  const { data: catalog, error, mutate } = useApi<Catalog>("/client/catalog");
  const [failure, setFailure] = useState<string>();
  const [saved, setSaved] = useState(false);
  // O Next.js guarda a página ao navegar; mudar isto limpa o formulário depois de criar.
  const [createdCount, setCreatedCount] = useState(0);

  if (error) return <Notice>{errorMessage(error)}</Notice>;
  if (!catalog) return <Loading />;

  const service = catalog.ownServices.find((candidate) => candidate.id === id);
  if (id && !service) return <Notice>Serviço não encontrado.</Notice>;

  async function save(input: ServiceInput) {
    setSaved(false);
    if (service) {
      await api(`/client/services/${service.id}`, "PUT", input);
      await mutate();
      setSaved(true);
    } else {
      const created = await api<Service>("/client/services", "POST", input);
      await mutate();
      setCreatedCount((count) => count + 1);
      router.replace(`/servicos/${created.id}`);
    }
  }

  async function run(action: () => Promise<unknown>) {
    setFailure(undefined);
    setSaved(false);
    try {
      await action();
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
  }

  const inReview = service?.status === "IN_REVIEW";
  const canSubmit = service?.status === "DRAFT";

  return (
    <>
      <PageHeader
        title={service?.name ?? "Novo serviço"}
        description={
          service?.status === "APPROVED"
            ? "Pode alterar o serviço. A versão actual continua em uso até a nova ser aprovada."
            : "Guarde o rascunho e, quando estiver pronto, envie-o para aprovação."
        }
        actions={
          <>
            {canSubmit && (
              <Button
                variant="primary"
                onClick={() =>
                  void run(async () => {
                    await api(`/client/services/${service.id}/submit`, "POST");
                    await mutate();
                  })
                }
              >
                Enviar para aprovação
              </Button>
            )}
            {service && !service.published && !inReview && (
              <ConfirmButton
                confirmLabel="Eliminar mesmo?"
                onConfirm={() =>
                  void run(async () => {
                    await api(`/client/services/${service.id}`, "DELETE");
                    router.replace("/servicos");
                    await mutate();
                  })
                }
              >
                Eliminar
              </ConfirmButton>
            )}
          </>
        }
      />
      <div className="flex flex-col gap-4">
        {service && <ServiceBadges service={service} />}
        {service?.status === "REJECTED" && (
          <Notice>
            O pedido foi rejeitado: {service.rejectionReason} Corrija e guarde para poder enviar de
            novo.
          </Notice>
        )}
        {inReview && (
          <Notice tone="warn">
            O serviço está em análise. Pode voltar a alterá-lo depois da resposta do administrador.
          </Notice>
        )}
        {failure && <Notice>{failure}</Notice>}
        {saved && <Notice tone="good">Rascunho guardado.</Notice>}
        <Panel>
          <ServiceEditor
            // Volta a ler os valores quando muda o estado ou a versão.
            key={`${service?.id}:${service?.version}:${service?.status}:${createdCount}`}
            service={service}
            groups={catalog.groups}
            templates={catalog.forms}
            readOnly={inReview}
            onSave={save}
          />
        </Panel>
      </div>
    </>
  );
}
