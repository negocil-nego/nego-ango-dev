import Image from "next/image";
import type { DemoService } from "./catalog-data";

/** Fundo branco fixo, como nos SDKs. */
export function Logo({ service, className }: { service: DemoService; className: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded bg-white p-1 ${className}`}>
      {service.logo ? (
        <Image src={service.logo} alt="" className="max-h-full w-auto max-w-full object-contain" />
      ) : (
        <span aria-hidden className="font-semibold text-[#141518]">
          {service.name[0]}
        </span>
      )}
    </span>
  );
}
