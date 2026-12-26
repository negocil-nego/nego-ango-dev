import Image from "next/image";
import type { DemoService } from "./catalog-data";

/** Fundo branco fixo, porque os logótipos foram desenhados para fundos claros. */
export function Logo({ service, className }: { service: DemoService; className: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded bg-white p-1 ${className}`}>
      <Image src={service.logo} alt="" className="max-h-full w-auto max-w-full object-contain" />
    </span>
  );
}
