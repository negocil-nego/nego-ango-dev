"use client";

import { Brand, useApi } from "@nego-ango/web-core";
import type { ProjectStatus } from "@nego-ango/web-core";
import Link from "next/link";
import { Account } from "./account";
import { isActive, sections } from "./nav";
import { SidebarLink } from "./sidebar-link";
import { usePermissions } from "./use-permissions";

interface SidebarProps {
  pathname: string;
  /** Só conta nos ecrãs pequenos, onde a barra começa fechada. */
  open: boolean;
  /** Só com os ícones, nos ecrãs grandes. */
  compact: boolean;
}

export function Sidebar({ pathname, open, compact }: SidebarProps) {
  const { can } = usePermissions();
  const { data: totals } = useApi<Record<ProjectStatus, number>>(
    can("PROJECTS_VIEW") ? "/admin/projects/totals" : null,
  );
  const allowed = sections
    .map((section) => ({ ...section, items: section.items.filter(({ view }) => can(view)) }))
    .filter(({ items }) => items.length > 0);
  const hidden = compact ? "lg:sr-only" : "";
  return (
    <aside
      className={`${open ? "flex" : "hidden"} flex-col gap-5 border-line bg-surface p-4 max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-dvh lg:shrink-0 lg:overflow-y-auto lg:border-r ${compact ? "lg:w-20" : "lg:w-64"}`}
    >
      <Link href="/" className="hidden px-1 text-lg lg:block">
        <Brand size={40} compact={compact} />
      </Link>
      <nav aria-label="Principal" className="flex flex-col gap-4">
        {allowed.map(({ title, items }) => (
          <div key={title}>
            <p className={`mb-1 px-3 text-xs font-medium text-muted ${hidden}`}>{title}</p>
            <ul className="flex flex-col gap-0.5">
              {items.map((item) => (
                <li key={item.href}>
                  <SidebarLink
                    item={item}
                    active={isActive(pathname, item.href)}
                    labelClass={hidden}
                    count={item.href === "/projects" ? totals?.IN_REVIEW : undefined}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <Account compact={compact} />
    </aside>
  );
}
