import type { DeliveryStatus } from "@nego-ango/web-core";

interface StatusInfo {
  value: DeliveryStatus;
  /** Para uma submissão, na tabela. */
  label: string;
  /** Para várias, no gráfico e nos separadores. */
  plural: string;
  color: string;
}

/** A ordem dos separadores e das fatias do gráfico. As cores estão em submissions.css. */
export const statuses: StatusInfo[] = [
  { value: "DELIVERED", label: "Entregue", plural: "Entregues", color: "var(--delivery-delivered)" },
  { value: "PENDING", label: "A enviar", plural: "A enviar", color: "var(--delivery-pending)" },
  { value: "RETRYING", label: "A repetir", plural: "A repetir", color: "var(--delivery-retrying)" },
  { value: "DEAD", label: "Falhou", plural: "Falhadas", color: "var(--delivery-dead)" },
  { value: "SKIPPED", label: "Sem webhook", plural: "Sem webhook", color: "var(--delivery-skipped)" },
];

export function StatusDot({ color }: { color: string }) {
  return <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />;
}

export function StatusLabel({ status }: { status: DeliveryStatus }) {
  const info = statuses.find(({ value }) => value === status);
  if (!info) return null;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <StatusDot color={info.color} />
      {info.label}
    </span>
  );
}
