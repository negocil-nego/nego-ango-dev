"use client";

import type { ProjectFile } from "@nego-ango/web-core";
import { Card } from "../../_ui/card";
import { ServiceItem } from "./service-item";
import type { Answerable } from "./use-project-file";

interface ServicesCardProps {
  groups: ProjectFile["groups"];
  busy: boolean;
  onApprove: (item: Answerable) => void;
  onReject: (item: Answerable) => void;
}

/** Os serviços do projecto, por grupo, com o contrato que o dono enviou para cada um. */
export function ServicesCard({ groups, ...answers }: ServicesCardProps) {
  return (
    <Card title="Serviços e contratos">
      <p className="-mt-3 mb-4 text-sm text-muted">
        Um contrato é da conta, por isso a resposta vale em todos os projectos deste utilizador.
      </p>
      {groups.length === 0 && (
        <p className="py-8 text-center text-sm text-muted">O projecto ainda não tem serviços.</p>
      )}
      <div className="flex flex-col gap-4">
        {groups.map(({ name, services }, index) => (
          <section key={index} className="rounded-2xl bg-paper p-3">
            <h3 className="px-2 pb-2 text-sm font-semibold">{name}</h3>
            <ul className="flex flex-col gap-2">
              {services.map((entry) => (
                <ServiceItem key={entry.service.id} entry={entry} {...answers} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Card>
  );
}
