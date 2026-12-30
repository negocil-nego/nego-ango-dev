"use client";

import type { FormEvent } from "react";
import { Button, Notice, Panel, TextField } from "@nego-ango/web-core";
import { useAction } from "../sdk/useAction";

/** Cria mais uma credencial, por exemplo uma para cada aplicação. */
export function CredentialForm({ onCreate }: { onCreate: (name: string) => Promise<void> }) {
  const { busy, failure, run } = useAction();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    void run(async () => {
      await onCreate(String(new FormData(form).get("name")));
      form.reset();
    });
  }

  return (
    <Panel className="flex flex-col gap-3">
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <TextField
            label="Nova credencial"
            name="name"
            placeholder="Por exemplo, Site da loja"
            required
            maxLength={120}
          />
        </div>
        <Button type="submit" variant="primary" disabled={busy}>
          Gerar chave e senha
        </Button>
      </form>
      {failure && <Notice>{failure}</Notice>}
    </Panel>
  );
}
