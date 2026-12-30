"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProjectSummary } from "@nego-ango/web-core";
import { Menu, menuItemClass, useApi } from "@nego-ango/web-core";
import { NewProjectDialog } from "./NewProjectDialog";
import { useProjectId } from "./ProjectNav";
import { rememberProject } from "./last-project";
import { canLeave, guardNavigation } from "./unsaved";

/** Mostra o projecto aberto, troca para outro e cria novos. */
export function ProjectSwitcher({ basePath }: { basePath: string }) {
  const id = useProjectId();
  const { data: projects } = useApi<ProjectSummary[]>("/client/projects");
  const [creating, setCreating] = useState(false);
  const current = projects?.find((project) => project.id === id);
  useEffect(() => rememberProject(id), [id]);

  return (
    <>
      <Menu
        trigger={
          <>
            <span className="truncate font-semibold">{current?.name ?? "Projectos"}</span>
            <span className="sr-only">, trocar de projecto</span>
            <svg aria-hidden viewBox="0 0 12 12" className="size-3 shrink-0 fill-none stroke-current">
              <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeWidth="1.5" />
            </svg>
          </>
        }
      >
        {projects?.map((project) => (
          <Link
            key={project.id}
            href={`${basePath}/${project.id}`}
            aria-current={project.id === id ? "true" : undefined}
            onNavigate={guardNavigation}
            className={menuItemClass}
          >
            <span className="min-w-0 flex-1 truncate">{project.name}</span>
            {project.id === id && <span aria-hidden>✓</span>}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => canLeave() && setCreating(true)}
          className={`${menuItemClass} mt-1 border-t border-line`}
        >
          <span aria-hidden>+</span> Novo projecto
        </button>
      </Menu>
      {creating && <NewProjectDialog basePath={basePath} onClose={() => setCreating(false)} />}
    </>
  );
}
