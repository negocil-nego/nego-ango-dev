"use client";

import { Button } from "@nego-ango/web-core";

/** O que aparece a quem ainda não tem projectos. O desenho é um fluxo à espera do primeiro grupo. */
export function Empty({ onCreate }: { onCreate: () => void }) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-12 text-center">
      <div aria-hidden className="mb-8 flex w-full max-w-sm items-center text-sm">
        <span className="shrink-0 rounded-full border-2 border-signal bg-surface px-4 py-2 font-semibold">
          Início
        </span>
        <span className="min-w-6 flex-1 border-t-2 border-dashed border-signal" />
        <span className="flex w-40 shrink-0 flex-col gap-2 rounded-lg border-2 border-dashed border-line bg-surface p-3">
          <span className="h-2.5 w-20 rounded-full bg-line" />
          <span className="h-8 rounded-md bg-paper" />
          <span className="h-8 rounded-md bg-paper" />
        </span>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Crie o seu primeiro projecto</h1>
      <p className="mt-2 text-sm text-muted">
        Um projecto guarda o fluxo de serviços e as credenciais para o mostrar na sua aplicação.
      </p>
      <Button variant="primary" className="mt-6" onClick={onCreate}>
        Criar projecto
      </Button>
    </section>
  );
}
