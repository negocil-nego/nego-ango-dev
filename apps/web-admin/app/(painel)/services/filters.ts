import type { Service } from "@nego-ango/web-core";

/** Os separadores da página, cada um com a regra que diz que serviços mostra. */
export const filters = [
  { value: "ALL", label: "Todos", matches: () => true },
  { value: "ACTIVE", label: "Em uso", matches: (service: Service) => service.published && !service.suspended },
  { value: "SUSPENDED", label: "Suspensos", matches: (service: Service) => service.suspended },
  { value: "WAITING", label: "Por publicar", matches: (service: Service) => !service.published },
] as const;

export type Filter = (typeof filters)[number]["value"];

export function countByFilter(services: Service[]) {
  return Object.fromEntries(
    filters.map(({ value, matches }) => [value, services.filter(matches).length]),
  ) as Record<Filter, number>;
}

export function filterServices(services: Service[], filter: Filter, search: string) {
  const matches = filters.find(({ value }) => value === filter)?.matches ?? (() => true);
  const text = search.toLowerCase();
  return services.filter(
    (service) =>
      matches(service) &&
      (service.name.toLowerCase().includes(text) || service.groupName.toLowerCase().includes(text)),
  );
}
