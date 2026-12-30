"use client";

import { ServiceLogo } from "@nego-ango/web-core";

/** Fundo branco fixo, porque os logótipos foram desenhados para fundos claros. */
export function LogoTile({ logo }: { logo: string | null }) {
  return (
    <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded bg-white p-0.5">
      <ServiceLogo logo={logo} className="pointer-events-none max-h-full max-w-full" />
    </span>
  );
}
