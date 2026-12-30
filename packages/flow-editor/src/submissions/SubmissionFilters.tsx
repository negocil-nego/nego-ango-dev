"use client";

import type { ServiceTotal } from "@nego-ango/web-core";
import { FilterChip } from "./FilterChip";
import { StatusTabs } from "./StatusTabs";
import type { Filters } from "./filters";
import { periods } from "./filters";

interface SubmissionFiltersProps {
  filters: Filters;
  services: ServiceTotal[];
  onChange: (next: Partial<Filters>) => void;
}

/** Os separadores com o estado e, por baixo, os outros filtros. */
export function SubmissionFilters({ filters, services, onChange }: SubmissionFiltersProps) {
  return (
    <>
      <StatusTabs value={filters.status} onChange={(status) => onChange({ status })} />
      <div className="flex flex-wrap gap-2 border-b border-line px-5 py-3 sm:px-6">
        <FilterChip
          label="Data"
          options={periods}
          value={filters.days}
          none={0}
          onChange={(days) => onChange({ days })}
        />
        <FilterChip
          label="Serviço"
          options={services.map(({ id, name }) => ({ value: id, label: name }))}
          value={filters.service}
          none=""
          onChange={(service) => onChange({ service })}
        />
      </div>
    </>
  );
}
