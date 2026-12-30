"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { Credential } from "@nego-ango/web-core";
import {
  Button,
  CopyField,
  EmptyState,
  Loading,
  Notice,
  PageHeader,
  Panel,
  TextField,
  api,
  errorMessage,
  useApi,
} from "@nego-ango/web-core";
import { CredentialRow } from "./CredentialRow";
import { NewCredential } from "./NewCredential";
import { useProjectId } from "./ProjectNav";

export function Credentials() {
  const projectId = useProjectId();
  const path = `/client/projects/${projectId}/credentials`;
  const { data: credentials, error, mutate } = useApi<Credential[]>(path);
  const [created, setCreated] = useState<Credential | null>(null);
  const [failure, setFailure] = useState<string>();

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setFailure(undefined);
    try {
      setCreated(await api<Credential>(path, "POST", { name: new FormData(form).get("name") }));
      form.reset();
      await mutate();
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
  }

  async function revoke(id: string) {
    setFailure(undefined);
    try {
      await api(`${path}/${id}`, "DELETE");
      await mutate();
    } catch (reason) {
      setFailure(errorMessage(reason));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Credenciais"
        description="A chave e a senha só permitem ler o fluxo publicado e submeter formulários. Quem usar a sua aplicação consegue vê-las, por isso nunca ponha aqui a senha da sua conta."
      />
      <Panel>
        <CopyField label="Id do projecto" value={projectId} />
      </Panel>
      {created?.apiPassword && (
        <NewCredential
          apiKey={created.apiKey}
          apiPassword={created.apiPassword}
          onDone={() => setCreated(null)}
        />
      )}
      <Panel>
        <form onSubmit={create} className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <TextField
              label="Nova credencial"
              name="name"
              placeholder="Por exemplo, Site da loja"
              required
              maxLength={120}
            />
          </div>
          <Button type="submit" variant="primary">
            Gerar chave e senha
          </Button>
        </form>
      </Panel>
      {(failure || error) && <Notice>{failure ?? errorMessage(error)}</Notice>}
      {!credentials && !error && <Loading />}
      {credentials?.length === 0 && <EmptyState title="Este projecto ainda não tem credenciais" />}
      <ul className="flex flex-col gap-2">
        {credentials?.map((credential) => (
          <CredentialRow
            key={credential.id}
            credential={credential}
            onRevoke={() => void revoke(credential.id)}
          />
        ))}
      </ul>
    </div>
  );
}
