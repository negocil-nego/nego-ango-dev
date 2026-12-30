import type { ProjectFile, ReviewStatus } from "@nego-ango/web-core";

const notes: Record<Exclude<ReviewStatus, "APPROVED">, string> = {
  IN_REVIEW: "por aprovar",
  REJECTED: "recusado",
};

/** O que ainda falta ao projecto. É um aviso: o administrador pode aprovar na mesma, e esses serviços continuam em teste. */
export function missingItems({ groups, owner, profile }: ProjectFile): string[] {
  const contracts = groups
    .flatMap(({ services }) => services)
    .filter(({ needsContract, contract }) => needsContract && contract?.status !== "APPROVED")
    .map(({ service, contract }) =>
      contract && contract.status !== "APPROVED"
        ? `Contrato com ${service.name}: ${notes[contract.status]}`
        : `Contrato com ${service.name}: por enviar`,
    );
  if (owner.role === "ADMIN" || profile?.status === "APPROVED") return contracts;
  return [`Identificação do dono: ${profile ? notes[profile.status] : "por enviar"}`, ...contracts];
}
