"use client";

import type { Service } from "@nego-ango/web-core";
import { LogoTile } from "../palette/LogoTile";
import { dragProps } from "../palette/drag";

interface ServiceToggleProps {
  service: Service;
  connected: boolean;
  onToggle: () => void;
}

/** Um clique liga o serviço ao fluxo e outro desliga-o. Também se pode arrastar para o quadro. */
export function ServiceToggle({ service, connected, onToggle }: ServiceToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={connected}
      className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm hover:bg-accent-soft"
      onClick={onToggle}
      {...dragProps({ kind: "service", serviceId: service.id })}
    >
      <LogoTile logo={service.logo} />
      <span className="min-w-0 flex-1 truncate">
        {service.name}
        {!service.published && <span className="block text-xs text-muted">Por aprovar</span>}
      </span>
      <span
        aria-hidden
        className={`flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${connected ? "bg-accent text-accent-ink" : "border border-line text-muted"}`}
      >
        {connected ? "✓" : "+"}
      </span>
    </button>
  );
}
