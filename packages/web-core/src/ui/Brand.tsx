import type { ReactNode } from "react";

/** O logótipo e o nome da plataforma. Cada aplicação tem o ficheiro em `public/logo.svg`. */
export function Brand({
  size = 36,
  compact = false,
  children,
}: {
  /** Lado do logótipo, em píxeis. Abaixo de 36, os desenhos das pontas deixam de se ler. */
  size?: number;
  /** Só o logótipo. O nome continua disponível para leitores de ecrã. */
  compact?: boolean;
  /** Texto a seguir ao nome, como a área da aplicação. */
  children?: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-semibold tracking-tight">
      {/* O fundo creme faz parte do logótipo, por isso é igual nos dois modos. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- é um SVG, não há nada a optimizar */}
      <img src="/logo.svg" alt="" width={size} height={size} className="shrink-0 rounded-[22%]" />
      <span className={compact ? "sr-only" : undefined}>Ovikele{children}</span>
    </span>
  );
}
