import type { ReactNode } from "react";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}

/**
 * Uma tabela com linhas largas. Uma ligação com `rowLinkClass` ocupa a linha toda; os botões
 * da mesma linha precisam de `relative` para ficarem por cima dela.
 */
export function DataTable<T>({ label, columns, rows, rowKey }: DataTableProps<T>) {
  return (
    <div className="relative overflow-x-auto rounded-3xl border border-line bg-surface px-3 pb-3">
      <table aria-label={label} className="w-full border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr>
            {columns.map(({ header, className = "" }) => (
              <th
                key={header}
                className={`whitespace-nowrap border-b border-line px-3 py-3.5 text-xs font-medium text-muted ${className}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="group relative">
              {columns.map(({ header, cell, className = "" }) => (
                <td
                  key={header}
                  className={`border-b border-line px-3 py-3 transition group-last:border-0 group-hover:border-transparent group-hover:bg-paper group-hover:first:rounded-l-2xl group-hover:last:rounded-r-2xl ${className}`}
                >
                  {cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const rowLinkClass = "font-medium after:absolute after:inset-0 after:rounded-2xl";
