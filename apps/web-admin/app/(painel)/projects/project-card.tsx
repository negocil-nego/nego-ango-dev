import type { ProjectRow } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import Link from "next/link";
import { Avatar } from "../_ui/avatar";
import { LogoRow } from "../_ui/logo-box";

/** Um projecto no quadro. O cartão inteiro abre a página de detalhe. */
export function ProjectCard({ project }: { project: ProjectRow }) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 transition hover:border-accent hover:shadow-md"
    >
      <span>
        <span className="flex items-start justify-between gap-2">
          <span className="min-w-0 truncate font-semibold">{project.name}</span>
          {project.publishedVersion !== null && (
            <span className="shrink-0 text-xs text-muted">v{project.publishedVersion}</span>
          )}
        </span>
        {project.description && (
          <span className="mt-0.5 line-clamp-2 text-xs text-muted">{project.description}</span>
        )}
      </span>
      {project.rejectionReason && (
        <span className="line-clamp-2 rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
          {project.rejectionReason}
        </span>
      )}
      <LogoRow services={project.services} />
      <span className="flex items-center gap-2 border-t border-line pt-3">
        <Avatar name={project.ownerName} />
        <span className="min-w-0 text-xs">
          <span className="block truncate font-medium">{project.ownerName}</span>
          <span className="block text-muted">{formatDate(project.createdAt)}</span>
        </span>
      </span>
    </Link>
  );
}
