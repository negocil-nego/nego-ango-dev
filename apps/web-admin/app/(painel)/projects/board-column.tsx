"use client";

import type { Page, ProjectRow, ProjectStatus } from "@nego-ango/web-core";
import { Button, Notice, errorMessage, useApi } from "@nego-ango/web-core";
import { useState } from "react";
import { Dot } from "../_ui/project-status";
import { ProjectCard } from "./project-card";
import { projectsPath } from "./path";

interface BoardColumnProps {
  value: ProjectStatus;
  label: string;
  color: string;
  search: string;
}

/** Uma coluna do quadro. Lê uma página de cada vez, e o botão do fundo acrescenta a seguinte. */
export function BoardColumn({ value, label, color, search }: BoardColumnProps) {
  const [pages, setPages] = useState(1);
  const { data } = useApi<Page<ProjectRow>>(projectsPath({ status: value, search, page: 0 }));

  return (
    <section
      aria-label={label}
      className="flex w-72 shrink-0 snap-start flex-col gap-3 self-start rounded-3xl border border-line bg-accent-soft/50 p-3 lg:max-h-[calc(100dvh-13rem)] xl:w-auto xl:min-w-0 xl:flex-1"
    >
      <header className="flex items-center gap-2 px-2 pt-1">
        <Dot color={color} />
        <h2 className="text-sm font-semibold">{label}</h2>
        <span className="ml-auto rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium tabular-nums">
          {data?.total ?? "…"}
        </span>
      </header>
      <div className="relative -mx-1 flex min-h-0 flex-col gap-3 overflow-y-auto px-1 pb-1 [scrollbar-width:thin]">
        {Array.from({ length: pages }, (_, page) => (
          <ColumnPage key={page} path={projectsPath({ status: value, search, page })} />
        ))}
        {data && data.totalPages > pages && (
          <Button small variant="ghost" onClick={() => setPages(pages + 1)}>
            Ver mais
          </Button>
        )}
      </div>
    </section>
  );
}

function ColumnPage({ path }: { path: string }) {
  const { data, error } = useApi<Page<ProjectRow>>(path);
  if (error) return <Notice>{errorMessage(error)}</Notice>;
  if (!data) return <p className="py-8 text-center text-xs text-muted">A carregar…</p>;
  if (data.total === 0) return <p className="py-8 text-center text-xs text-muted">Nenhum projecto</p>;
  return (
    <ul className="flex flex-col gap-3">
      {data.items.map((project) => (
        <li key={project.id}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
