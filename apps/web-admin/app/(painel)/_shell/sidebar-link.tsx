import { Icon } from "@nego-ango/web-core";
import Link from "next/link";
import type { NavItem } from "./nav";

interface SidebarLinkProps {
  item: NavItem;
  active: boolean;
  labelClass: string;
  /** Quantos pedidos esperam resposta nesta página. */
  count?: number;
}

export function SidebarLink({ item, active, labelClass, count }: SidebarLinkProps) {
  return (
    <Link
      href={item.href}
      title={item.label}
      aria-current={active ? "page" : undefined}
      className="flex h-10 items-center gap-3 rounded-full px-3.5 text-sm text-muted transition hover:bg-accent-soft hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent-ink"
    >
      <Icon name={item.icon} />
      <span className={`truncate ${labelClass}`}>{item.label}</span>
      {count !== undefined && count > 0 && (
        <span
          className={`ml-auto rounded-full bg-[#141518] px-2 py-0.5 text-xs font-semibold text-[#f5c400] ${labelClass}`}
        >
          {count}
          <span className="sr-only"> por aprovar</span>
        </span>
      )}
    </Link>
  );
}
