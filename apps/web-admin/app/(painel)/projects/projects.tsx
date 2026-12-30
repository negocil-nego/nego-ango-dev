"use client";

import type { ProjectStatus } from "@nego-ango/web-core";
import { PageHeader, useApi } from "@nego-ango/web-core";
import { useState } from "react";
import { SearchField } from "../_ui/search-field";
import { useView } from "../_ui/use-view";
import { ViewToggle } from "../_ui/view-toggle";
import { ProjectBoard } from "./project-board";
import { ProjectTable } from "./project-table";

/** Os projectos de todas as contas, num quadro por estado ou numa tabela. */
export function Projects() {
  const [view, setView] = useView("projectos");
  const [search, setSearch] = useState("");
  const { data: totals } = useApi<Record<ProjectStatus, number>>("/admin/projects/totals");

  return (
    <>
      <PageHeader
        title="Projectos"
        description="Um projecto entra em “Por aprovar” quando é publicado. Até ser aprovado, os seus serviços ficam em modo de teste."
        actions={<ViewToggle view={view} onChange={setView} />}
      />
      <div className="mb-4">
        <SearchField label="Projecto, dono ou email" onSearch={setSearch} />
      </div>
      {view === "board" ? (
        <ProjectBoard search={search} />
      ) : (
        <ProjectTable key={search} search={search} totals={totals} />
      )}
    </>
  );
}
