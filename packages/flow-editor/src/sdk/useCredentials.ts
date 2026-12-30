"use client";

import type { Credential } from "@nego-ango/web-core";
import { api, useApi } from "@nego-ango/web-core";
import { keepPassword } from "./fresh-passwords";

export type CredentialAction = "rotate-key" | "rotate-password" | "disable" | "enable";

/** As credenciais de um projecto, da mais recente para a mais antiga, e o que se faz com elas. */
export function useCredentials(projectId: string) {
  const path = `/client/projects/${projectId}/credentials`;
  const { data: credentials, error, mutate } = useApi<Credential[]>(path);

  async function create(name: string) {
    keepPassword(await api<Credential>(path, "POST", { name }));
    await mutate();
  }

  async function change(id: string, action: CredentialAction) {
    keepPassword(await api<Credential>(`${path}/${id}/${action}`, "POST"));
    await mutate();
  }

  return { credentials, error, create, change };
}
