import type { ProjectRow } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import Link from "next/link";
import { StatusLabel } from "../_ui/project-status";
import { LatestList } from "./latest-list";

export function LatestProjects({ projects }: { projects: ProjectRow[] }) {
  return (
    <LatestList title="Últimos projectos" href="/projects" empty="Ainda não há projectos.">
      {projects.map((project) => (
        <li key={project.id} className="flex items-center gap-3 py-2.5">
          <span className="min-w-0 flex-1">
            <Link
              href={`/projects/${project.id}`}
              className="block truncate text-sm font-medium hover:underline"
            >
              {project.name}
            </Link>
            <span className="block truncate text-xs text-muted">
              {project.ownerName}, {formatDate(project.createdAt)}
            </span>
          </span>
          <StatusLabel status={project.status} />
        </li>
      ))}
    </LatestList>
  );
}
