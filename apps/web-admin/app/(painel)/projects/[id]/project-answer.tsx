"use client";

import type { ProjectFile } from "@nego-ango/web-core";
import { Button, formatDate } from "@nego-ango/web-core";
import { Card } from "../../_ui/card";
import { usePermissions } from "../../_shell/use-permissions";
import { StatusLabel } from "../../_ui/project-status";
import { missingItems } from "./missing";
import type { Answerable } from "./use-project-file";

interface ProjectAnswerProps {
  project: ProjectFile;
  busy: boolean;
  onApprove: (item: Answerable) => void;
  onReject: (item: Answerable) => void;
}

/** O estado do projecto e os botões da resposta. */
export function ProjectAnswer({ project, busy, onApprove, onReject }: ProjectAnswerProps) {
  const { id, name, status, reviewedAt, reviewedBy, submittedAt, rejectionReason } = project;
  const item = { path: `/admin/projects/${id}`, name };
  const canAnswer = usePermissions().can("PROJECTS_MANAGE");
  const missing = missingItems(project);

  return (
    <Card title="Aprovação" aside={<StatusLabel status={status} />}>
      <div className="flex flex-col gap-3 text-sm">
        {status === "DRAFT" && (
          <p className="text-muted">Ainda não foi publicado, por isso não há nada para aprovar.</p>
        )}
        {status === "IN_REVIEW" && submittedAt && (
          <p className="text-muted">À espera de resposta desde {formatDate(submittedAt)}.</p>
        )}
        {reviewedAt && reviewedBy && (
          <p className="text-muted">
            Respondido por {reviewedBy} em {formatDate(reviewedAt)}.
          </p>
        )}
        {rejectionReason && <p className="text-danger">Motivo: {rejectionReason}</p>}
        {missing.length > 0 && status !== "DRAFT" && (
          <div className="rounded-2xl bg-paper p-4">
            <p className="font-medium">Documentos por resolver</p>
            <ul className="mt-1 list-disc pl-4 text-muted">
              {missing.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        )}
        {canAnswer && status !== "DRAFT" && (
          <div className="flex flex-wrap gap-2 *:flex-1">
            {status !== "REJECTED" && (
              <Button variant="danger" className="rounded-full!" disabled={busy} onClick={() => onReject(item)}>
                {status === "APPROVED" ? "Retirar aprovação" : "Recusar"}
              </Button>
            )}
            {status !== "APPROVED" && (
              <Button variant="primary" className="rounded-full!" disabled={busy} onClick={() => onApprove(item)}>
                Aprovar projecto
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
