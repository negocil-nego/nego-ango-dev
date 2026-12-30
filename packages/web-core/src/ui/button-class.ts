// Fora do index.tsx, que é "use client", para as páginas do servidor também poderem usar.

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-accent text-accent-ink hover:opacity-90",
  secondary: "border border-line bg-surface hover:border-accent",
  ghost: "text-muted hover:bg-accent-soft hover:text-ink",
  danger: "border border-line text-danger hover:bg-danger-soft",
};

/**
 * A camada de estado do Material Design: um véu da cor do texto por cima do elemento,
 * a 8% com o rato em cima e a 12% com o foco ou o toque.
 */
export const stateLayer =
  "relative overflow-hidden before:pointer-events-none before:absolute before:inset-0 before:bg-current before:opacity-0 before:transition-opacity hover:before:opacity-8 focus-visible:before:opacity-12 active:before:opacity-12";

/** Botões que flutuam sobre o quadro: redondos, com fundo próprio e sombra leve. */
export const floatingClass =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium shadow-sm transition hover:bg-accent-soft disabled:opacity-50";

/** Um botão flutuante em destaque, preto no modo claro e branco no escuro. */
export const floatingStrongClass = `inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-ink pl-3 pr-4 text-sm font-semibold text-surface shadow-md transition hover:shadow-lg ${stateLayer}`;

/** Um botão flutuante só com um ícone. */
export const floatingIconClass =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-sm font-medium shadow-sm transition hover:bg-accent-soft aria-expanded:bg-accent-soft";

/** Aspecto de botão para elementos que não são botões, como o Link. */
export function buttonClass(variant: ButtonVariant = "secondary", small = false) {
  const size = small ? "h-8 px-2.5 text-sm" : "h-10 px-4 text-sm";
  return `inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium transition disabled:opacity-50 ${size} ${buttonStyles[variant]}`;
}
