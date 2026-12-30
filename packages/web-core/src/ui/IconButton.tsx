"use client";

import { Icon } from "./Icon";
import type { IconName } from "./Icon";
import { stateLayer } from "./button-class";

/** Fundo do círculo. Sem ele, o botão é só o ícone. */
const fills = {
  accent: "bg-accent text-accent-ink shadow-sm",
  soft: "bg-accent-soft text-ink",
  danger: "bg-danger-soft text-danger",
  /** Para algo que falta fazer. Pára de pulsar para quem pede menos movimento. */
  alert: "bg-alert text-white animate-alert motion-reduce:animate-none",
};

interface IconButtonProps {
  icon: IconName;
  /** O que o botão faz. Aparece com o rato em cima e é lido pelos leitores de ecrã. */
  label: string;
  danger?: boolean;
  /** Dá destaque ao botão com um círculo cheio. */
  fill?: keyof typeof fills;
  disabled?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
}

/** Botão só com ícone, do Material Design: um círculo de 40 px que escurece com o rato. */
export function IconButton(props: IconButtonProps) {
  const { icon, label, danger, fill, disabled, type = "button", onClick } = props;
  return (
    <button
      type={type}
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full transition disabled:opacity-40 ${stateLayer} ${fill ? fills[fill] : danger ? "text-danger" : "text-muted"}`}
    >
      <Icon name={icon} />
    </button>
  );
}
