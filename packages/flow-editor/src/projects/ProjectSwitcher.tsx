"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ProjectSummary } from "@nego-ango/web-core";
import { Icon, Menu, MenuGroup, MenuLabel, menuItemClass, useApi } from "@nego-ango/web-core";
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
            <Icon name="expand" className="size-4" />
          </>
        }
      >
        <MenuGroup label="Projectos">
          {projects?.map((project) => (
            <Link
              key={project.id}
              href={`${basePath}/${project.id}`}
              aria-current={project.id === id ? "true" : undefined}
              onNavigate={guardNavigation}
              className={menuItemClass}
            >
              <MenuLabel icon="folder">{project.name}</MenuLabel>
              {project.id === id && <Icon name="check" className="size-4" />}
            </Link>
          ))}
        </MenuGroup>
        <MenuGroup>
          <button
            type="button"
            onClick={() => canLeave() && setCreating(true)}
            className={menuItemClass}
          >
            <MenuLabel icon="folder-add">Novo projecto</MenuLabel>
          </button>
        </MenuGroup>
      </Menu>
      {creating && <NewProjectDialog basePath={basePath} onClose={() => setCreating(false)} />}
    </>
  );
}
