import type { Catalog, Service, ServiceInput } from "@nego-ango/web-core";
import { api, errorMessage, useApi } from "@nego-ango/web-core";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

/** O serviço que está no endereço e o que se pode fazer com ele. Sem id, serve para criar. */
export function useOwnService() {
  const { id } = useParams<{ id?: string }>();
  const router = useRouter();
  const { data: catalog, error, mutate } = useApi<Catalog>("/client/catalog");
  const [failure, setFailure] = useState<string>();
  const [saved, setSaved] = useState(false);
  // O Next.js guarda a página ao navegar; mudar isto limpa o formulário depois de criar.
  const [createdCount, setCreatedCount] = useState(0);

  const service = catalog?.ownServices.find((candidate) => candidate.id === id);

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
      router.replace(`/services/${created.id}`);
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

  const submit = () =>
    void run(async () => {
      await api(`/client/services/${service?.id}/submit`, "POST");
      await mutate();
    });

  const remove = () =>
    void run(async () => {
      await api(`/client/services/${service?.id}`, "DELETE");
      router.replace("/services");
      await mutate();
    });

  return {
    catalog,
    service,
    error,
    failure,
    saved,
    missing: Boolean(id && catalog && !service),
    // Volta a ler os valores quando muda o estado ou a versão.
    formKey: `${service?.id}:${service?.version}:${service?.status}:${createdCount}`,
    save,
    submit,
    remove,
  };
}
