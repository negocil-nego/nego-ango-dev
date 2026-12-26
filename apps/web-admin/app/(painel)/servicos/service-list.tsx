"use client";

import type { Service } from "@nego-ango/web-core";
import {
  Button,
  ConfirmButton,
  Loading,
  Notice,
  PageHeader,
  ServiceBadges,
  api,
  buttonClass,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import Link from "next/link";
import { useState } from "react";
import { useAction } from "@/lib/use-action";

export function ServiceList() {
  const { data: services, error, mutate } = useApi<Service[]>("/admin/services");
  const [search, setSearch] = useState("");
  const action = useAction();
  const shown = services?.filter(({ name }) =>
    name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const change = (service: Service, path: "suspend" | "resume") =>
    void action.run(async () => {
      await api(`/admin/services/${service.id}/${path}`, "POST");
      await mutate();
    });

  return (
    <>
      <PageHeader
        title="Serviços"
        description="Suspender um serviço retira-o logo de todas as aplicações, mesmo das já publicadas."
        actions={
          <Link href="/servicos/novo" className={buttonClass("primary")}>
            Novo serviço
          </Link>
        }
      />
      <input
        type="search"
        aria-label="Procurar serviço"
        placeholder="Procurar serviço"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mb-4 h-10 w-full rounded-md border border-line bg-surface px-3 text-sm sm:max-w-xs"
      />
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!services && !error && <Loading />}
      <ul className="flex flex-col gap-2">
        {shown?.map((service) => (
          <li
            key={service.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-4 py-3"
          >
            {service.ownerName ? (
              <span className="font-medium">{service.name}</span>
            ) : (
              <Link
                href={`/servicos/${service.id}`}
                className="font-medium underline decoration-line underline-offset-4 hover:decoration-accent"
              >
                {service.name}
              </Link>
            )}
            <span className="mr-auto text-sm text-muted">
              {service.groupName}, {service.ownerName ?? "da plataforma"}
            </span>
            <ServiceBadges service={service} />
            {service.published &&
              (service.suspended ? (
                <Button small disabled={action.busy} onClick={() => change(service, "resume")}>
                  Repor
                </Button>
              ) : (
                <ConfirmButton
                  confirmLabel="Suspender mesmo?"
                  disabled={action.busy}
                  onConfirm={() => change(service, "suspend")}
                >
                  Suspender
                </ConfirmButton>
              ))}
          </li>
        ))}
      </ul>
    </>
  );
}
