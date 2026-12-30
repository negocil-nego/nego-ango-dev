"use client";

import type { Service, ServiceGroup } from "@nego-ango/web-core";
import { PageHeader, api, buttonClass, useApi } from "@nego-ango/web-core";
import Link from "next/link";
import { useState } from "react";
import { useAction } from "@/lib/use-action";
import { usePermissions } from "../_shell/use-permissions";
import { PageState } from "../_ui/page-state";
import { SearchField } from "../_ui/search-field";
import { Tabs } from "../_ui/tabs";
import { useView } from "../_ui/use-view";
import { ViewToggle } from "../_ui/view-toggle";
import { countByFilter, filterServices, filters } from "./filters";
import type { Filter } from "./filters";
import { ServiceBoard } from "./service-board";
import { ServiceTable } from "./service-table";

export function ServiceList() {
  const { data: services, error, mutate } = useApi<Service[]>("/admin/services");
  const { data: groups } = useApi<ServiceGroup[]>("/admin/groups");
  const [view, setView] = useView("servicos");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const canManage = usePermissions().can("SERVICES_MANAGE");
  const action = useAction();
  const shown = services && filterServices(services, filter, search);

  const actions = {
    canManage,
    busy: action.busy,
    onChange: (service: Service, change: "suspend" | "resume") =>
      void action.run(async () => {
        await api(`/admin/services/${service.id}/${change}`, "POST");
        await mutate();
      }),
  };

  return (
    <>
      <PageHeader
        title="Serviços"
        description="Suspender um serviço retira-o logo de todas as aplicações, mesmo das já publicadas."
        actions={
          <>
            <ViewToggle view={view} onChange={setView} />
            {canManage && (
              <Link href="/services/new" className={`${buttonClass("primary")} rounded-full!`}>
                Novo serviço
              </Link>
            )}
          </>
        }
      />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          label="Filtro"
          options={filters}
          value={filter}
          counts={services && countByFilter(services)}
          onChange={setFilter}
        />
        <SearchField label="Serviço ou grupo" onSearch={setSearch} />
      </div>
      <PageState
        failure={action.error}
        error={error}
        loading={!shown}
        empty={shown?.length === 0 && "Nenhum serviço encontrado"}
      />
      {shown && shown.length > 0 && view === "board" && (
        <ServiceBoard services={shown} groups={groups ?? []} actions={actions} />
      )}
      {shown && shown.length > 0 && view === "table" && <ServiceTable services={shown} actions={actions} />}
    </>
  );
}
