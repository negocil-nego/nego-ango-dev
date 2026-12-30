import { stateLayer } from "@nego-ango/web-core";

export { stateLayer };

export type SiteButtonVariant = "filled" | "outlined";

const variants: Record<SiteButtonVariant, string> = {
  filled: "bg-accent text-accent-ink hover:shadow-md active:shadow-none",
  outlined: "border border-muted/60 text-ink",
};

const sizes = {
  medium: "h-10 px-4 text-sm lg:px-5",
  large: "h-12 px-7 text-base",
};

/** Botões do site público, em forma de cápsula. O painel continua com o `buttonClass` do web-core. */
export function siteButton(variant: SiteButtonVariant, size: keyof typeof sizes = "medium") {
  return `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition ${stateLayer} ${sizes[size]} ${variants[variant]}`;
}
