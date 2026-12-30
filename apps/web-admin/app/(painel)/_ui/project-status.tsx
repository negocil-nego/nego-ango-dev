import type { ProjectStatus } from "@nego-ango/web-core";

/** A ordem das colunas do quadro e das fatias do gráfico. */
export const statuses: { value: ProjectStatus; label: string; color: string }[] = [
  { value: "IN_REVIEW", label: "Por aprovar", color: "var(--status-in-review)" },
  { value: "APPROVED", label: "Aprovados", color: "var(--status-approved)" },
  { value: "REJECTED", label: "Recusados", color: "var(--status-rejected)" },
  { value: "DRAFT", label: "Em rascunho", color: "var(--status-draft)" },
];

const single: Record<ProjectStatus, string> = {
  IN_REVIEW: "Por aprovar",
  APPROVED: "Aprovado",
  REJECTED: "Recusado",
  DRAFT: "Em rascunho",
};

export function Dot({ color }: { color: string }) {
  return <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />;
}

export function StatusLabel({ status }: { status: ProjectStatus }) {
  const color = statuses.find(({ value }) => value === status)?.color ?? "";
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium">
      <Dot color={color} />
      {single[status]}
    </span>
  );
}
