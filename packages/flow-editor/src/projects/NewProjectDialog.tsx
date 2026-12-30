"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import type { NewProject } from "@nego-ango/web-core";
import { Button, Dialog, Notice, TextField, api, errorMessage, forget } from "@nego-ango/web-core";
import { keepPassword } from "../sdk/fresh-passwords";

/** Cria o projecto e abre logo o editor dele. */
export function NewProjectDialog({ basePath, onClose }: { basePath: string; onClose: () => void }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const project = await api<NewProject>("/client/projects", "POST", {
        name: data.get("name"),
        description: data.get("description") || null,
      });
      keepPassword(project.credential);
      // O Next.js guarda esta página ao navegar, por isso a janela tem de ser fechada.
      onClose();
      void forget("/client/projects");
      router.push(`${basePath}/${project.id}`);
    } catch (reason) {
      setError(errorMessage(reason));
      setSaving(false);
    }
  }

  return (
    <Dialog title="Novo projecto" onClose={onClose}>
      <form onSubmit={create} className="flex flex-col gap-4">
        <TextField label="Nome" name="name" required maxLength={120} autoFocus />
        <TextField label="Descrição" name="description" maxLength={500} hint="Opcional." />
        {error && <Notice>{error}</Notice>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            Criar projecto
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
