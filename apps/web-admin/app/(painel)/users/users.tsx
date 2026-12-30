"use client";

import type { Page, User } from "@nego-ango/web-core";
import { Button, PageHeader, Pagination, useApi } from "@nego-ango/web-core";
import { useState } from "react";
import { PageState } from "../_ui/page-state";
import { SearchField } from "../_ui/search-field";
import { Tabs } from "../_ui/tabs";
import { useView } from "../_ui/use-view";
import { ViewToggle } from "../_ui/view-toggle";
import { NewUserDialog } from "./new-user-dialog";
import { useAccess } from "./use-access";
import { UserBoard } from "./user-board";
import { UserTable } from "./user-table";

const filters = [
  { value: "ALL", label: "Todos" },
  { value: "CLIENT", label: "Clientes" },
  { value: "ADMIN", label: "Administradores" },
  { value: "INACTIVE", label: "Desactivados" },
] as const;

type Filter = (typeof filters)[number]["value"];

export function Users() {
  const [view, setView] = useView("utilizadores");
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState({ search: "", filter: "ALL" as Filter, page: 0 });
  const totals = useApi<Record<Filter, number>>("/admin/users/totals");
  const { data, error, mutate } = useApi<Page<User>>(
    `/admin/users?search=${encodeURIComponent(query.search)}&filter=${query.filter}&page=${query.page}`,
  );
  const refresh = () => Promise.all([mutate(), totals.mutate()]);
  const access = useAccess(refresh);

  return (
    <>
      <PageHeader
        title="Utilizadores"
        description="Desactivar uma conta termina logo a sessão. As aplicações já publicadas continuam a funcionar."
        actions={
          <>
            <ViewToggle view={view} onChange={setView} />
            {access.canManage && (
              <Button variant="primary" className="rounded-full!" onClick={() => setCreating(true)}>
                Novo utilizador
              </Button>
            )}
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Filtro"
          options={filters}
          value={query.filter}
          counts={query.search ? undefined : totals.data}
          onChange={(filter) => setQuery({ ...query, filter, page: 0 })}
        />
        <SearchField
          label="Nome ou email"
          onSearch={(search) => setQuery((current) => ({ ...current, search, page: 0 }))}
        />
      </div>
      <PageState
        failure={access.error}
        error={error}
        loading={!data}
        empty={data?.total === 0 && "Nenhum utilizador encontrado"}
      />
      {data && data.total > 0 && view === "board" && <UserBoard users={data.items} access={access} />}
      {data && data.total > 0 && view === "table" && <UserTable users={data.items} access={access} />}
      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onChange={(page) => setQuery({ ...query, page })}
        />
      )}
      {creating && (
        <NewUserDialog roles={access.roles} onCreated={refresh} onClose={() => setCreating(false)} />
      )}
    </>
  );
}
