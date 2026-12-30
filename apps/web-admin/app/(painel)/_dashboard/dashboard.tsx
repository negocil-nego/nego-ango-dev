"use client";

import type { Overview } from "@nego-ango/web-core";
import { PageHeader, useApi } from "@nego-ango/web-core";
import { PageState } from "../_ui/page-state";
import { GroupChart } from "./group-chart";
import { LatestProjects } from "./latest-projects";
import { LatestUsers } from "./latest-users";
import { StatCards } from "./stat-cards";
import { StatusChart } from "./status-chart";

/** A página inicial. Tudo vem de um só pedido. */
export function Dashboard() {
  const { data, error } = useApi<Overview>("/admin/overview");
  return (
    <>
      <PageHeader title="Visão geral" />
      <PageState error={error} loading={!data} />
      {data && (
        <div className="grid gap-4 lg:grid-cols-2">
          <StatCards totals={data.totals} waiting={data.projectsByStatus.IN_REVIEW} />
          <GroupChart groups={data.groups} />
          <StatusChart totals={data.projectsByStatus} />
          {data.latestUsers && <LatestUsers users={data.latestUsers} />}
          {data.latestProjects && <LatestProjects projects={data.latestProjects} />}
        </div>
      )}
    </>
  );
}
