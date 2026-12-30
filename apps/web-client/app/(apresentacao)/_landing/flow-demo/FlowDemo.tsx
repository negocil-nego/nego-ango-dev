"use client";

import { useState } from "react";
import type { DemoService } from "../catalog-data";
import { Board } from "./Board";
import { groups } from "./demo-data";
import { Phone } from "./Phone";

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
      <Board connected={connected} selected={selected} onToggle={toggle} onOpen={open} />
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
