import type { GroupUsage } from "@nego-ango/web-core";
import { LogoBox } from "../_ui/logo-box";

interface ColumnProps {
  service: GroupUsage["services"][number];
  /** O valor da barra mais alta, que enche a coluna. */
  highest: number;
}

/** Uma barra do gráfico, com o valor por cima e o serviço por baixo. */
export function Column({ service, highest }: ColumnProps) {
  const { name, logo, projects } = service;
  return (
    <li className="group flex min-w-20 flex-1 flex-col items-center gap-2 text-center" title={name}>
      <div className="flex h-48 w-full max-w-16 flex-col justify-end rounded-2xl bg-paper">
        <span className="py-1.5 text-sm font-semibold">{projects}</span>
        {projects > 0 && (
          <div
            className="rounded-2xl bg-accent transition-[height,filter] duration-300 group-hover:brightness-95"
            style={{ height: `${(projects / highest) * 80}%` }}
          />
        )}
      </div>
      <LogoBox small logo={logo} />
      <span className="line-clamp-2 text-xs">
        {name}
        <span className="sr-only">: {projects} projectos</span>
      </span>
    </li>
  );
}
