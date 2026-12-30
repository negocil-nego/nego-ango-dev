"use client";

import type { Project } from "@nego-ango/web-core";
import {
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Panel,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { BaseUrlField } from "../sdk/BaseUrlField";
import { CredentialFields } from "../sdk/CredentialFields";
import { ProjectIdField } from "../sdk/ProjectIdField";
import { useCredentials } from "../sdk/useCredentials";
import { CredentialForm } from "./CredentialForm";
import { useProjectId } from "./ProjectNav";

/** Todas as credenciais do projecto. O botão SDKs do quadro mostra só uma. */
export function Credentials() {
  const projectId = useProjectId();
  const project = useApi<Project>(`/client/projects/${projectId}`);
  const { credentials, error, create, change } = useCredentials(projectId);
  const failure = project.error ?? error;
  const saveProject = (next: Project) => void project.mutate(next, { revalidate: false });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Credenciais"
        description="A chave e a senha só permitem ler o fluxo publicado e submeter formulários. Quem usar a sua aplicação consegue vê-las, por isso nunca ponha aqui a senha da sua conta."
      />
      {project.data && (
        <Panel className="flex flex-col gap-3">
          <ProjectIdField project={project.data} onProjectChange={saveProject} />
          <BaseUrlField project={project.data} onProjectChange={saveProject} />
        </Panel>
      )}
      <CredentialForm onCreate={create} />
      {failure && <Notice>{errorMessage(failure)}</Notice>}
      {!credentials && !error && <Loading />}
      {credentials?.length === 0 && <EmptyState title="Este projecto ainda não tem credenciais" />}
      {credentials?.map((credential) => (
        <Panel key={credential.id} className="flex flex-col gap-4">
          <h2 className="font-semibold">{credential.name}</h2>
          <CredentialFields credential={credential} onChange={change} />
        </Panel>
      ))}
    </div>
  );
}
