import type { ProjectStatus } from "@nego-ango/web-core";

interface Query {
  /** Vazio para todos os estados. */
  status?: ProjectStatus;
  search: string;
  page: number;
}

export function projectsPath({ status, search, page }: Query) {
  const query = new URLSearchParams({ search, page: String(page) });
  if (status) query.set("status", status);
  return `/admin/projects?${query}`;
}
