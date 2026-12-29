"use client";

import type { Page, Role, User } from "@nego-ango/web-core";
import {
  Badge,
  Button,
  Loading,
  Notice,
  PageHeader,
  Pagination,
  api,
  errorMessage,
  formatDate,
  useApi,
} from "@nego-ango/web-core";
import { useState } from "react";
import { useAction } from "@/lib/use-action";

export function Users() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const { data: me } = useApi<User>("/me");
  const { data, error, mutate } = useApi<Page<User>>(
    `/admin/users?search=${encodeURIComponent(search)}&page=${page}`,
  );
  const action = useAction();

  const change = (user: User, access: { role: Role; active: boolean }) =>
    void action.run(async () => {
      await api(`/admin/users/${user.id}`, "PUT", access);
      await mutate();
    });

  return (
    <>
      <PageHeader
        title="Utilizadores"
        description="Desactivar uma conta termina logo a sessão. As aplicações já publicadas continuam a funcionar."
      />
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(0);
          setSearch(String(new FormData(event.currentTarget).get("search")));
        }}
      >
        <input
          type="search"
          name="search"
          aria-label="Procurar por nome ou email"
          placeholder="Nome ou email"
          className="h-10 w-full rounded-md border border-line bg-surface px-3 text-sm sm:max-w-xs"
        />
        <Button type="submit">Procurar</Button>
      </form>
      {(action.error || error) && <Notice>{action.error ?? errorMessage(error)}</Notice>}
      {!data && !error && <Loading />}
      <ul className="flex flex-col gap-2">
        {data?.items.map((user) => (
          <li
            key={user.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-line bg-surface px-4 py-3"
          >
            <div className="mr-auto min-w-0">
              <p className="truncate font-medium">{user.name}</p>
              <p className="truncate text-sm text-muted">
                {user.email}, desde {formatDate(user.createdAt)}
              </p>
            </div>
            {!user.active && <Badge tone="bad">Desactivada</Badge>}
            <select
              aria-label={`Perfil de ${user.name}`}
              value={user.role}
              disabled={action.busy || user.id === me?.id}
              onChange={(event) =>
                change(user, { role: event.target.value as Role, active: user.active })
              }
              className="h-8 rounded-md border border-line bg-surface px-2 text-sm disabled:opacity-60"
            >
              <option value="CLIENT">Cliente</option>
              <option value="ADMIN">Administrador</option>
            </select>
            <Button
              small
              variant={user.active ? "danger" : "secondary"}
              disabled={action.busy || user.id === me?.id}
              onClick={() => change(user, { role: user.role, active: !user.active })}
            >
              {user.active ? "Desactivar" : "Activar"}
            </Button>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
}
