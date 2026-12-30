import type { ReactNode } from "react";
import { Icon } from "./Icon";
import type { IconName } from "./Icon";

/** Opções do mesmo assunto. Uma linha separa cada grupo do anterior. */
export function MenuGroup({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="[&+&]:mt-1.5 [&+&]:pt-1.5 [&+&]:before:mx-3 [&+&]:before:mb-1.5 [&+&]:before:block [&+&]:before:border-t [&+&]:before:border-line"
    >
      {label && (
        <p aria-hidden className="truncate px-3 pb-1 pt-1.5 text-xs font-medium text-muted">
          {label}
        </p>
      )}
      {children}
    </div>
  );
}

interface MenuLabelProps {
  icon: IconName;
  /** Para sair ou apagar: o ícone fica com a cor do texto. */
  danger?: boolean;
  children: ReactNode;
}

/** O que vai dentro de cada opção: o ícone e o texto, que se corta se não couber. */
export function MenuLabel({ icon, danger, children }: MenuLabelProps) {
  return (
    <>
      <Icon name={icon} className={danger ? "size-5" : "size-5 text-muted"} />
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </>
  );
}
