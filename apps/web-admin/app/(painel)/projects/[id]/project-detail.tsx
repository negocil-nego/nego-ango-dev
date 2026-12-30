"use client";

import { Icon } from "@nego-ango/web-core";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageState } from "../../_ui/page-state";
import { RejectDialog } from "../../_ui/reject-dialog";
import { OwnerCard } from "./owner-card";
import { ProfileCard } from "./profile-card";
import { ProjectAnswer } from "./project-answer";
import { ProjectInfo } from "./project-info";
import { ServicesCard } from "./services-card";
import { useProjectFile } from "./use-project-file";

/** Tudo sobre um projecto e o seu dono, com os documentos e a resposta do administrador. */
export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { project, error, action, approve, askReason, rejecting, reject, closeReject } =
    useProjectFile(id);

  return (
    <>
      <Link
        href="/projects"
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <Icon name="back" className="size-4" />
        Projectos
      </Link>
      <PageState failure={rejecting ? undefined : action.error} error={error} loading={!project} />
      {project && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <ProjectInfo project={project} />
            <ServicesCard
              groups={project.groups}
              busy={action.busy}
              onApprove={approve}
              onReject={askReason}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6">
            <ProjectAnswer
              project={project}
              busy={action.busy}
              onApprove={approve}
              onReject={askReason}
            />
            <OwnerCard owner={project.owner} />
            <ProfileCard
              profile={project.profile}
              busy={action.busy}
              onApprove={approve}
              onReject={askReason}
            />
          </div>
        </div>
      )}
      {rejecting && (
        <RejectDialog
          name={rejecting.name}
          busy={action.busy}
          error={action.error}
          onReject={reject}
          onClose={closeReject}
        />
      )}
    </>
  );
}
