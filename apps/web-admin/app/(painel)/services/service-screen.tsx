"use client";

import { FormPreview } from "@nego-ango/flow-editor";
import type { FormDefinition, Service, ServiceGroup, ServiceInput } from "@nego-ango/web-core";
import {
  Loading,
  Notice,
  PageHeader,
  Panel,
  ServiceEditor,
  api,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { usePermissions } from "../_shell/use-permissions";

/** Cria ou altera um serviço da plataforma, que fica logo aprovado. */
export function ServiceScreen() {
  const { id } = useParams<{ id?: string }>();
  const router = useRouter();
  const canManage = usePermissions().can("SERVICES_MANAGE");
  const services = useApi<Service[]>("/admin/services");
  const groups = useApi<ServiceGroup[]>("/admin/groups");
  const forms = useApi<FormDefinition[]>("/admin/forms");
  // O Next.js guarda a página ao navegar; mudar isto limpa o formulário depois de guardar.
  const [savedCount, setSavedCount] = useState(0);
  const error = services.error ?? groups.error ?? forms.error;

  if (error) return <Notice>{errorMessage(error)}</Notice>;
  if (!services.data || !groups.data || !forms.data) return <Loading />;

  const service = services.data.find((candidate) => candidate.id === id);
  if (id && !service) return <Notice>Serviço não encontrado.</Notice>;

  async function save(input: ServiceInput) {
    if (service) await api(`/admin/services/${service.id}`, "PUT", input);
    else await api("/admin/services", "POST", input);
    await services.mutate();
    setSavedCount((count) => count + 1);
    router.push("/services");
  }

  return (
    <>
      <PageHeader
        title={service?.name ?? "Novo serviço"}
        description="Fica logo aprovado. Os projectos que já usam o serviço mantêm os seus formulários."
      />
      <Panel>
        <ServiceEditor
          key={`${service?.id}:${savedCount}`}
          service={service}
          groups={groups.data}
          templates={forms.data}
          readOnly={!canManage}
          onSave={save}
          preview={({ name, logo, forms }) => <FormPreview name={name} logo={logo} forms={forms} />}
        />
      </Panel>
    </>
  );
}
