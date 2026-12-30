"use client";

import {
  Loading,
  Notice,
  PageHeader,
  Panel,
  ServiceEditor,
  errorMessage,
} from "@nego-ango/web-core";
import { ServiceActions } from "./service-actions";
import { ServiceState } from "./service-state";
import { useOwnService } from "./use-own-service";

/** Serve para criar (sem id no endereço) e para alterar um serviço. */
export function ServiceScreen() {
  const { catalog, service, error, failure, saved, missing, formKey, save, submit, remove } =
    useOwnService();

  if (error) return <Notice>{errorMessage(error)}</Notice>;
  if (!catalog) return <Loading />;
  if (missing) return <Notice>Serviço não encontrado.</Notice>;

  return (
    <>
      <PageHeader
        title={service?.name ?? "Novo serviço"}
        description={
          service?.status === "APPROVED"
            ? "Pode alterar o serviço. A versão actual continua em uso até a nova ser aprovada."
            : "Guarde o rascunho e, quando estiver pronto, envie-o para aprovação."
        }
        actions={<ServiceActions service={service} onSubmit={submit} onRemove={remove} />}
      />
      <div className="flex flex-col gap-4">
        {service && <ServiceState service={service} />}
        {failure && <Notice>{failure}</Notice>}
        {saved && <Notice tone="good">Rascunho guardado.</Notice>}
        <Panel>
          <ServiceEditor
            key={formKey}
            service={service}
            groups={catalog.groups}
            templates={catalog.forms}
            readOnly={service?.status === "IN_REVIEW"}
            onSave={save}
          />
        </Panel>
      </div>
    </>
  );
}
