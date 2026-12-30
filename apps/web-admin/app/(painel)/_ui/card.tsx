import type { ReactNode } from "react";

interface CardProps {
  title?: ReactNode;
  /** À direita do título: um selector, um estado ou uma ligação. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Um bloco da página, com cantos largos. */
export function Card({ title, aside, className = "", children }: CardProps) {
  return (
    <section className={`min-w-0 rounded-3xl border border-line bg-surface p-5 sm:p-6 ${className}`}>
      {title && (
        <header className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}
