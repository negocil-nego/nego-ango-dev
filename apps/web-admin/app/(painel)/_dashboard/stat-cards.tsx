"use client";

import type { Overview, Permission } from "@nego-ango/web-core";
import { usePermissions } from "../_shell/use-permissions";
import { StatCard } from "./stat-card";

interface StatCardsProps {
  totals: Overview["totals"];
  /** Projectos à espera de resposta. */
  waiting: number;
}

/** Os quatro totais, com ligação às páginas que esta pessoa pode abrir. O dos projectos leva a cor principal, porque é o que pede trabalho. */
export function StatCards({ totals, waiting }: StatCardsProps) {
  const { can } = usePermissions();
  const cards = [
    { label: "Projectos", value: totals.projects, href: "/projects", view: "PROJECTS_VIEW", note: `${waiting} por aprovar` },
    { label: "Utilizadores", value: totals.users, href: "/users", view: "USERS_VIEW" },
    { label: "Grupos de serviços", value: totals.groups, href: "/groups", view: "GROUPS_VIEW" },
    { label: "Serviços", value: totals.services, href: "/services", view: "SERVICES_VIEW" },
  ] satisfies { label: string; value: number; href: string; view: Permission; note?: string }[];
  return (
    <ul className="grid grid-cols-2 gap-4 lg:col-span-2 xl:grid-cols-4">
      {cards.map((card, index) => (
        <li key={card.href}>
          <StatCard {...card} href={can(card.view) ? card.href : undefined} strong={index === 0} />
        </li>
      ))}
    </ul>
  );
}
