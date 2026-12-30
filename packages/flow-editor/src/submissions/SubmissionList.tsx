"use client";

import { useState } from "react";
import type { Page, ServiceTotal, Submission } from "@nego-ango/web-core";
import {
  EmptyState,
  IconButton,
  Loading,
  Notice,
  Pagination,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { SearchField } from "./SearchField";
import { SubmissionDialog } from "./SubmissionDialog";
import { SubmissionFilters } from "./SubmissionFilters";
import { SubmissionTable } from "./SubmissionTable";
import type { Filters } from "./filters";
import { isFiltering, noFilters, toQuery } from "./filters";

interface SubmissionListProps {
  /** O caminho das submissões do projecto, no backend. */
  path: string;
  services: ServiceTotal[];
  /** Volta a ler também os números do resumo. */
  onRefresh: () => void;
}

/** A tabela, com a pesquisa e os filtros por cima. */
export function SubmissionList({ path, services, onRefresh }: SubmissionListProps) {
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<Submission>();
  const { data, error, isValidating, mutate } = useApi<Page<Submission>>(
    `${path}?${toQuery(filters, page)}`,
    { keepPreviousData: true },
  );

  function change(next: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...next }));
    setPage(0);
  }

  function refresh() {
    void mutate();
    onRefresh();
  }

  return (
    <section className="min-w-0 self-start rounded-3xl border border-line bg-surface pb-4">
      <header className="flex flex-wrap items-center gap-3 px-5 pb-4 pt-5 sm:px-6">
        <h1 className="mr-auto text-3xl font-semibold tracking-tight">Submissões</h1>
        <div className="flex w-full items-center gap-1 @2xl:w-auto">
          <SearchField label="Procurar" onSearch={(search) => change({ search })} />
          <IconButton icon="rotate" label="Actualizar" disabled={isValidating} onClick={refresh} />
        </div>
      </header>
      <SubmissionFilters filters={filters} services={services} onChange={change} />
      {error && (
        <div className="p-5">
          <Notice>{errorMessage(error)}</Notice>
        </div>
      )}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && (
        <div className="p-5 pb-1">
          {isFiltering(filters) ? (
            <EmptyState title="Nenhuma submissão com estes filtros" />
          ) : (
            <EmptyState title="Ainda não há submissões">
              Aparecem aqui assim que alguém enviar um formulário através de um SDK.
            </EmptyState>
          )}
        </div>
      )}
      {data && data.items.length > 0 && (
        <SubmissionTable
          submissions={data.items}
          logos={new Map(services.map(({ id, logo }) => [id, logo]))}
          onOpen={setOpen}
        />
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
      {open && <SubmissionDialog submission={open} onClose={() => setOpen(undefined)} />}
    </section>
  );
}
