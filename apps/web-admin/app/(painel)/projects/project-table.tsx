"use client";

import type { Page, ProjectRow, ProjectStatus } from "@nego-ango/web-core";
import { Pagination, formatDate, useApi } from "@nego-ango/web-core";
import Link from "next/link";
import { useState } from "react";
import { DataTable, rowLinkClass } from "../_ui/data-table";
import type { Column } from "../_ui/data-table";
import { LogoRow } from "../_ui/logo-box";
import { PageState } from "../_ui/page-state";
import { StatusLabel, statuses } from "../_ui/project-status";
import { Tabs } from "../_ui/tabs";
import { projectsPath } from "./path";

const columns: Column<ProjectRow>[] = [
  {
    header: "Projecto",
    cell: ({ id, name, publishedVersion }) => (
      <>
        <Link href={`/projects/${id}`} className={rowLinkClass}>
          {name}
        </Link>
        <span className="block text-xs text-muted">
          {publishedVersion === null ? "Nunca publicado" : `Versão ${publishedVersion}`}
        </span>
      </>
    ),
  },
  {
    header: "Utilizador",
    cell: ({ ownerName, ownerEmail }) => (
      <>
        {ownerName}
        <span className="block text-xs text-muted">{ownerEmail}</span>
      </>
    ),
  },
  { header: "Serviços", cell: ({ services }) => <LogoRow services={services} /> },
  { header: "Criado em", cell: ({ createdAt }) => formatDate(createdAt), className: "whitespace-nowrap" },
  { header: "Estado", cell: ({ status }) => <StatusLabel status={status} /> },
];

interface ProjectTableProps {
  search: string;
  totals?: Record<ProjectStatus, number>;
}

export function ProjectTable({ search, totals }: ProjectTableProps) {
  const [status, setStatus] = useState<ProjectStatus | "ALL">("ALL");
  const [page, setPage] = useState(0);
  const { data, error } = useApi<Page<ProjectRow>>(
    projectsPath({ status: status === "ALL" ? undefined : status, search, page }),
  );
  const all = totals && Object.values(totals).reduce((sum, total) => sum + total, 0);

  return (
    <>
      <div className="mb-4 flex">
        <Tabs
          label="Estado"
          options={[{ value: "ALL", label: "Todos" }, ...statuses]}
          value={status}
          // Com uma procura feita, os totais já não correspondem às linhas.
          counts={search || all === undefined ? undefined : { ...totals, ALL: all }}
          onChange={(next) => {
            setStatus(next);
            setPage(0);
          }}
        />
      </div>
      <PageState error={error} loading={!data} empty={data?.total === 0 && "Nenhum projecto encontrado"} />
      {data && data.total > 0 && (
        <DataTable label="Projectos" columns={columns} rows={data.items} rowKey={({ id }) => id} />
      )}
      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </>
  );
}
