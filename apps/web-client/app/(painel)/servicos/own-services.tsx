"use client";

import type { Service } from "@nego-ango/web-core";
import {
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  ServiceBadges,
  buttonClass,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import Link from "next/link";

export function OwnServices() {
  const { data: services, error } = useApi<Service[]>("/client/services");
  return (
    <>
      <PageHeader
        title="Os meus serviços"
        description="Crie um serviço seu para o usar nos fluxos. Depois de aprovado, fica disponível para todos os utilizadores da plataforma."
        actions={
          <Link href="/servicos/novo" className={buttonClass("primary")}>
            Novo serviço
          </Link>
        }
      />
      {error && <Notice>{errorMessage(error)}</Notice>}
      {!services && !error && <Loading />}
      {services?.length === 0 && <EmptyState title="Ainda não criou nenhum serviço" />}
      <ul className="flex flex-col gap-2">
        {services?.map((service) => (
          <li key={service.id}>
            <Link
              href={`/servicos/${service.id}`}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-line bg-surface px-4 py-3 hover:border-accent"
            >
              <span className="font-medium">{service.name}</span>
              <span className="mr-auto text-sm text-muted">{service.groupName}</span>
              <ServiceBadges service={service} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
