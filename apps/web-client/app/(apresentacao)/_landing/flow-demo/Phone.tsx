"use client";

import Image from "next/image";
import type { DemoGroup, DemoService } from "../catalog-data";
import ovikele from "../logos/ovikele.svg";
import { PhoneForm } from "./PhoneForm";
import { PhoneSent } from "./PhoneSent";
import { PhoneServices } from "./PhoneServices";

/** Imita o bottom sheet dos SDKs móveis, com as cores verdadeiras deles. */
export function Phone({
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
            <span className="flex flex-col items-center gap-1 font-semibold">
              Loja da Ana
              <span className="flex items-center gap-1.5 text-xs text-white/80">
                <Image src={ovikele} alt="" className="size-4" />
                Ovikele
              </span>
            </span>
          </div>
          {/* Rola sem mostrar a barra, como num telemóvel. */}
          <div className="min-h-0 flex-1 overflow-y-auto rounded-t-3xl bg-paper px-4 py-5 [scrollbar-width:none]">
            {!selected && <PhoneServices groups={groups} onOpen={onOpen} />}
            {selected && !sent && (
              <PhoneForm key={selected.name} service={selected} onSend={onSend} />
            )}
            {selected && sent && <PhoneSent name={selected.name} onRestart={() => onOpen(null)} />}
          </div>
        </div>
      </div>
    </div>
  );
}
