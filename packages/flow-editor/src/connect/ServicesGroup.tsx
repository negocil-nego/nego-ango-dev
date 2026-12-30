"use client";

import { Icon, stateLayer } from "@nego-ango/web-core";
import { useId } from "react";
import type { ReactNode } from "react";

interface ServicesGroupProps {
  name: string;
  /** Quantos serviços do grupo estão ligados ao fluxo. */
  connected: number;
  open: boolean;
  /** Durante uma pesquisa o grupo fica aberto e não se pode fechar. */
  locked: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Um grupo da barra lateral. O título mostra ou esconde os serviços. */
export function ServicesGroup(props: ServicesGroupProps) {
  const { name, connected, open, locked, onToggle, children } = props;
  const listId = useId();
  return (
    <section>
      <h2>
        <button
          type="button"
          disabled={locked}
          aria-expanded={open}
          aria-controls={listId}
          className={`flex h-10 w-full items-center gap-2 rounded-xl px-2 text-left text-xs font-semibold text-muted ${locked ? "" : stateLayer}`}
          onClick={onToggle}
        >
          <span className="min-w-0 flex-1 truncate">{name}</span>
          {!open && connected > 0 && (
            <span
              title={`${connected} ligados ao fluxo`}
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-accent-ink"
            >
              {connected}
            </span>
          )}
          {!locked && (
            <Icon
              name="expand"
              className={`size-5 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
            />
          )}
        </button>
      </h2>
      <div id={listId} hidden={!open}>
        <div className="flex flex-col gap-0.5 pb-2">{children}</div>
      </div>
    </section>
  );
}
