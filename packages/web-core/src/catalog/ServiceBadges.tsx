import type { Service, ServiceStatus } from "../api/types";
import { Badge } from "../ui";

const statusLabels: Record<ServiceStatus, { label: string; tone: "neutral" | "good" | "warn" | "bad" }> =
  {
    DRAFT: { label: "Rascunho", tone: "neutral" },
    IN_REVIEW: { label: "Em análise", tone: "warn" },
    APPROVED: { label: "Aprovado", tone: "good" },
    REJECTED: { label: "Rejeitado", tone: "bad" },
  };

export function ServiceBadges({ service }: { service: Service }) {
  const { label, tone } = statusLabels[service.status];
  return (
    <span className="flex flex-wrap gap-1">
      <Badge tone={tone}>{label}</Badge>
      {service.published && service.status !== "APPROVED" && (
        <Badge tone="good">Versão anterior em uso</Badge>
      )}
      {service.suspended && <Badge tone="bad">Suspenso</Badge>}
    </span>
  );
}

/** Os logótipos da plataforma estão no backend; os dos clientes, em endereços externos. */
export function ServiceLogo({ logo, className = "" }: { logo: string | null; className?: string }) {
  if (!logo) return null;
  const base = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";
  const src = logo.startsWith("/") ? base + logo : logo;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`object-contain ${className}`} />;
}
