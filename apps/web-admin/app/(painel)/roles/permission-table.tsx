"use client";

import type { Permission } from "@nego-ango/web-core";
import { Icon } from "@nego-ango/web-core";
import { Fragment } from "react";
import { sections } from "../_shell/nav";
import type { NavItem } from "../_shell/nav";
import { PermissionBox } from "./permission-box";

interface PermissionTableProps {
  value: Permission[];
  /** As que se podem marcar ou desmarcar. */
  grantable: Permission[];
  onChange: (permissions: Permission[]) => void;
}

/** Uma linha por menu, com uma caixa para o abrir e outra para alterar o que lá está. */
export function PermissionTable({ value, grantable, onChange }: PermissionTableProps) {
  const without = (...removed: (Permission | undefined)[]) =>
    value.filter((permission) => !removed.includes(permission));

  /** Alterar obriga a abrir, por isso as duas caixas andam juntas. */
  const toggleView = ({ view, manage }: NavItem) =>
    onChange(value.includes(view) ? without(view, manage) : [...value, view]);
  const toggleManage = (view: Permission, manage: Permission) =>
    onChange(value.includes(manage) ? without(manage) : [...without(view), view, manage]);

  const box = (permission: Permission, label: string, onToggle: () => void) => (
    <PermissionBox
      label={label}
      checked={value.includes(permission)}
      disabled={!grantable.includes(permission)}
      onToggle={onToggle}
    />
  );

  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="text-xs text-muted">
          <th className="pb-2 font-medium">Menu</th>
          <th className="w-20 pb-2 text-center font-medium">Abrir</th>
          <th className="w-20 pb-2 text-center font-medium">Alterar</th>
        </tr>
      </thead>
      <tbody>
        {sections.map(({ title, items }) => (
          <Fragment key={title}>
            <tr>
              <th colSpan={3} scope="colgroup" className="border-t border-line pb-1 pt-4 font-semibold">
                {title}
              </th>
            </tr>
            {items.map((item) => (
              <tr key={item.href}>
                <th scope="row" className="py-1 font-normal">
                  <span className="flex items-center gap-3">
                    <Icon name={item.icon} className="size-5 text-muted" />
                    {item.label}
                  </span>
                </th>
                <td className="text-center">
                  {box(item.view, `Abrir ${item.label}`, () => toggleView(item))}
                </td>
                <td className="text-center">
                  {item.manage &&
                    box(item.manage, `Alterar ${item.label}`, () => toggleManage(item.view, item.manage!))}
                </td>
              </tr>
            ))}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}
