"use client";

import { useState } from "react";
import type { Project } from "@nego-ango/web-core";
import {
  Button,
  Dialog,
  IconButton,
  Loading,
  Notice,
  errorMessage,
} from "@nego-ango/web-core";
import { BaseUrlField } from "./BaseUrlField";
import { CopyAll } from "./CopyAll";
import { CredentialFields } from "./CredentialFields";
import { ProjectIdField } from "./ProjectIdField";
import { useAction } from "./useAction";
import { useCredentials } from "./useCredentials";

interface SdkDialogProps {
  project: Project;
  onProjectChange: (project: Project) => void;
  onClose: () => void;
}

/** Os quatro valores que os SDKs pedem, com o mesmo nome que têm no código. */
export function SdkDialog({ project, onProjectChange, onClose }: SdkDialogProps) {
  const { credentials, error, create, change } = useCredentials(project.id);
  const { busy, failure, run } = useAction();
  const [changedId, setChangedId] = useState<string>();
  const [message, setMessage] = useState<string>();
  // Depois de mexer numa credencial, continua a mostrar-se essa, mesmo que fique desactivada.
  const credential =
    credentials?.find(({ id }) => id === changedId) ??
    credentials?.find(({ revokedAt }) => !revokedAt) ??
    credentials?.[0];

  return (
    <Dialog
      title="SDKs"
      onClose={onClose}
      actions={
        <>
          <CopyAll project={project} credential={credential} onCopied={setMessage} />
          <IconButton icon="close" label="Fechar" onClick={onClose} />
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <ProjectIdField project={project} onProjectChange={onProjectChange} />
        {credential && (
          <CredentialFields
            key={credential.id}
            credential={credential}
            onChange={(id, action) => {
              setChangedId(id);
              return change(id, action);
            }}
          />
        )}
        {credentials?.length === 0 && (
          <Button
            variant="primary"
            className="self-start"
            disabled={busy}
            onClick={() => void run(() => create("Principal"))}
          >
            Gerar apiKey e apiPassword
          </Button>
        )}
        {!credentials && !error && <Loading />}
        {(failure || error) && <Notice>{failure ?? errorMessage(error)}</Notice>}
        <BaseUrlField project={project} onProjectChange={onProjectChange} />
        {message && <p className="px-4 text-xs text-muted">{message}</p>}
      </div>
    </Dialog>
  );
}
