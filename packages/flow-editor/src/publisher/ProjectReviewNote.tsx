"use client";

import type { Project } from "@nego-ango/web-core";

/** Por baixo do quadro, enquanto o projecto publicado não estiver aprovado pela administração. */
export function ProjectReviewNote({ project }: { project: Project }) {
  const { reviewStatus, rejectionReason } = project;
  if (reviewStatus === "DRAFT" || reviewStatus === "APPROVED") return null;
  const rejected = reviewStatus === "REJECTED";
  return (
    <p
      role="status"
      className={`absolute bottom-28 left-1/2 z-10 w-max max-w-[min(32rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl border px-4 py-2 text-center text-sm shadow-sm sm:bottom-4 ${rejected ? "border-transparent bg-danger-soft text-danger" : "border-line bg-surface"}`}
    >
      {rejected
        ? `Projecto recusado: ${rejectionReason}. Corrija e publique outra vez.`
        : "Projecto em análise pela administração. Até ser aprovado, os serviços ficam em modo de teste."}
    </p>
  );
}
