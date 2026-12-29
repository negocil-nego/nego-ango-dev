"use client";

import type { FormEvent } from "react";
import type { Project } from "@nego-ango/web-core";
import { Button, Notice, Panel, TextField, errorMessage, fieldErrorsOf } from "@nego-ango/web-core";

interface ProjectFormProps {
  project: Project;
  failure: unknown;
  saved: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/** Nome, descrição e webhook do projecto. */
export function ProjectForm({ project, failure, saved, onSubmit }: ProjectFormProps) {
  const errors = fieldErrorsOf(failure);
  return (
    <Panel>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <TextField
          label="Nome"
          name="name"
          required
          maxLength={120}
          defaultValue={project.name}
          error={errors.name}
        />
        <TextField
          label="Descrição"
          name="description"
          maxLength={500}
          defaultValue={project.description ?? ""}
          error={errors.description}
        />
        <TextField
          label="Endereço do webhook"
          name="webhookUrl"
          type="url"
          maxLength={500}
          placeholder="https://"
          hint="O seu sistema recebe aqui cada formulário submetido."
          defaultValue={project.webhookUrl ?? ""}
          error={errors.webhookUrl}
        />
        {failure !== null && <Notice>{errorMessage(failure)}</Notice>}
        {saved && <Notice tone="good">Alterações guardadas.</Notice>}
        <Button type="submit" variant="primary" className="self-start">
          Guardar
        </Button>
      </form>
    </Panel>
  );
}
