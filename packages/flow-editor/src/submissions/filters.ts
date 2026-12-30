import type { DeliveryStatus } from "@nego-ango/web-core";

/** O que está escolhido por cima da tabela. Um valor vazio não filtra. */
export interface Filters {
  search: string;
  status: DeliveryStatus | "";
  service: string;
  /** Quantos dias contar para trás, a começar em hoje. */
  days: number;
}

export const noFilters: Filters = { search: "", status: "", service: "", days: 0 };

/** O valor é o número de dias. */
export const periods = [
  { value: 1, label: "Hoje" },
  { value: 7, label: "Últimos 7 dias" },
  { value: 30, label: "Últimos 30 dias" },
];

/** O primeiro instante do período, à meia-noite da hora local. */
export function startOf(days: number, now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
}

/** Os filtros no formato que o backend espera. */
export function toQuery({ search, status, service, days }: Filters, page: number, now = new Date()) {
  const query = new URLSearchParams({ page: String(page) });
  if (search) query.set("search", search);
  if (status) query.set("status", status);
  if (service) query.set("service", service);
  if (days) query.set("from", startOf(days, now).toISOString());
  return query.toString();
}

export function isFiltering({ search, status, service, days }: Filters) {
  return Boolean(search || status || service || days);
}
