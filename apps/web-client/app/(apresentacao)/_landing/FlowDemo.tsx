"use client";

import { useState } from "react";
import { payments, publicServices, television } from "./catalog-data";
import type { DemoGroup, DemoService } from "./catalog-data";
import { Logo } from "./Logo";

const groups: DemoGroup[] = [
  payments,
  publicServices,
  // Dois serviços por grupo, para os três terem a mesma altura e as ligações acertarem.
  { ...television, services: television.services.filter(({ name }) => name !== "Cilcabo") },
];

/** Curvas do início (à esquerda) até ao meio de cada um dos três grupos. */
const edges = ["M0 150 C60 150 40 50 100 50", "M0 150 L100 150", "M0 150 C60 150 40 250 100 250"];

const referenceFields = ["Entidade", "Referência"];
const transferFields = ["IBAN", "Beneficiário", "Valor"];

/** Um editor em miniatura: o que muda no quadro muda logo no telemóvel. */
export function FlowDemo() {
  const [connected, setConnected] = useState(() => groups.map(() => true));
  const [selected, setSelected] = useState<DemoService | null>(null);
  const [sent, setSent] = useState(false);

  function open(service: DemoService | null) {
    setSelected(service);
    setSent(false);
  }

  function toggle(index: number) {
    const next = connected.map((value, position) => (position === index ? !value : value));
    setConnected(next);
    // Um serviço de um grupo desligado deixa de existir na aplicação.
    if (!next[index] && selected && groups[index].services.includes(selected)) open(null);
  }

  return (
    <div className="mt-12 grid overflow-hidden rounded-xl border border-line bg-paper lg:grid-cols-[1fr_24rem]">
      <div className="site-board flex flex-col px-4 py-6 sm:px-8 sm:py-8">
        <p className="mb-6 text-sm text-muted">
          Experimente: toque num serviço ou desligue um grupo.
        </p>
        <div className="flex flex-1 items-stretch">
          <div className="flex items-center">
            <span className="rounded-full border-2 border-signal bg-surface px-3 py-2 text-sm font-semibold sm:px-5">
              Início
            </span>
          </div>
          {/* O svg é absoluto para tomar a altura dos grupos em vez de a definir. */}
          <div className="relative w-6 shrink-0 sm:w-auto sm:flex-1">
            <svg
              aria-hidden
              viewBox="0 0 100 300"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full"
            >
              {edges.map((path, index) => (
                <path key={path} d={path} data-connected={connected[index]} className="flow-edge" />
              ))}
            </svg>
          </div>
          <ul className="grid min-w-0 flex-1 auto-rows-fr sm:w-72 sm:flex-none">
            {groups.map((group, index) => (
              <li key={group.name} className="flex flex-col justify-center py-2">
                <div
                  className={`rounded-lg border-2 border-line bg-surface ${connected[index] ? "" : "opacity-60"}`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
                    <span className="truncate text-sm font-semibold">{group.name}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={connected[index]}
                      aria-label={`Ligar ${group.name} ao início`}
                      onClick={() => toggle(index)}
                      className="group -my-1 shrink-0 py-1"
                    >
                      <span className="flex h-5 w-9 rounded-full bg-line p-0.5 group-aria-checked:justify-end group-aria-checked:bg-signal">
                        <span className="size-4 rounded-full bg-paper" />
                      </span>
                    </button>
                  </div>
                  <ul className="flex flex-col gap-1.5 p-2">
                    {group.services.map((service) => (
                      <li key={service.name}>
                        <button
                          type="button"
                          disabled={!connected[index]}
                          aria-pressed={selected === service}
                          onClick={() => open(service)}
                          className="flex w-full items-center gap-2 rounded-md border border-transparent bg-paper px-2 py-1.5 text-left text-sm enabled:hover:border-muted aria-pressed:border-signal"
                        >
                          <Logo service={service} className="h-7 w-11" />
                          {service.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Phone
        groups={groups.filter((_, index) => connected[index])}
        selected={selected}
        sent={sent}
        onOpen={open}
        onSend={() => setSent(true)}
      />
    </div>
  );
}

/** Imita o bottom sheet dos SDKs móveis, com as cores verdadeiras deles. */
function Phone({
  groups,
  selected,
  sent,
  onOpen,
  onSend,
}: {
  groups: DemoGroup[];
  selected: DemoService | null;
  sent: boolean;
  onOpen: (service: DemoService | null) => void;
  onSend: () => void;
}) {
  const isTransfer = selected !== null && payments.services.includes(selected);
  const fields = isTransfer ? transferFields : referenceFields;

  return (
    <div className="flex flex-col justify-center border-t border-line bg-surface px-4 py-8 lg:border-l lg:border-t-0">
      <div
        role="group"
        aria-label="Como fica na aplicação"
        className="mx-auto flex h-[34rem] w-full max-w-72 flex-col overflow-hidden rounded-[2.25rem] border-[6px] border-[#000000] bg-[#6d7472] pt-10 text-ink"
      >
        <div className="flex min-h-0 flex-1 flex-col rounded-t-3xl bg-(--sheet-header)">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center px-4 py-4 text-sm text-white">
            {selected ? (
              <button type="button" onClick={() => onOpen(null)} className="justify-self-start">
                ‹ Voltar
              </button>
            ) : (
              <span />
            )}
            <span className="font-semibold">Loja da Ana</span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto rounded-t-3xl bg-paper px-4 py-5">
            {!selected && <ServiceList groups={groups} onOpen={onOpen} />}
            {selected && !sent && (
              <form
                key={selected.name}
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  onSend();
                }}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center gap-3">
                  <Logo service={selected} className="h-10 w-14" />
                  <div>
                    <p className="font-semibold">{selected.name}</p>
                    <p className="text-xs text-muted">
                      {isTransfer ? "Transferência bancária" : "Pagamento por referência"}
                    </p>
                  </div>
                </div>
                {fields.map((field) => (
                  <label key={field} className="flex flex-col gap-1.5 text-xs font-medium">
                    {field}
                    <input
                      autoComplete="off"
                      className="h-10 rounded-lg border border-line bg-transparent px-3 text-sm font-normal"
                    />
                  </label>
                ))}
                <button
                  type="submit"
                  className="h-11 rounded-lg bg-accent text-sm font-semibold text-accent-ink"
                >
                  Enviar
                </button>
                <p className="text-center text-xs text-muted">É um exemplo. Nada é enviado.</p>
              </form>
            )}
            {selected && sent && (
              <div role="status" className="flex h-full flex-col items-center justify-center text-center">
                <svg aria-hidden viewBox="0 0 48 48" className="mb-4 size-12 fill-none stroke-signal stroke-2">
                  <circle cx="24" cy="24" r="22" />
                  <path d="m16 24 6 6 11-12" strokeWidth="3" />
                </svg>
                <p className="font-semibold">Pedido enviado</p>
                <p className="mt-1 text-xs text-muted">Recebemos o seu pedido de {selected.name}.</p>
                <button
                  type="button"
                  onClick={() => onOpen(null)}
                  className="mt-5 h-10 rounded-lg border border-signal px-5 text-sm font-semibold"
                >
                  Fazer outro pedido
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiceList({
  groups,
  onOpen,
}: {
  groups: DemoGroup[];
  onOpen: (service: DemoService) => void;
}) {
  if (groups.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted">
        Nenhum grupo está ligado ao início, por isso não há serviços para mostrar.
      </p>
    );
  }
  return (
    <>
      <p className="font-semibold">O que pretende fazer?</p>
      {groups.map((group) => (
        <div key={group.name} className="mt-4">
          <p className="mb-2 text-xs font-semibold">{group.name}</p>
          <div className="grid grid-cols-2 gap-2">
            {group.services.map((service) => (
              <button
                key={service.name}
                type="button"
                onClick={() => onOpen(service)}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-surface p-1.5 text-left text-xs leading-tight hover:border-accent"
              >
                <Logo service={service} className="h-8 w-10" />
                {service.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
