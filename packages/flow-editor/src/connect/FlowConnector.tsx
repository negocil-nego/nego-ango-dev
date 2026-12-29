"use client";

import type { ReactNode } from "react";
import { FlowLoader } from "../FlowLoader";
import { useProjectId } from "../projects/ProjectNav";
import { Connector } from "./Connector";

interface FlowConnectorProps {
  /** Canto superior esquerdo: menu e selector de projectos. */
  start: ReactNode;
  /** Canto superior direito, depois dos botões: a conta. */
  end: ReactNode;
}

/**
 * O quadro do web-client. Aqui só se ligam e desligam serviços; alterá-los é no web-admin.
 * Os cantos ficam fora do carregamento, para se poder trocar de projecto mesmo se este falhar.
 */
export function FlowConnector({ start, end }: FlowConnectorProps) {
  return (
    <main className="relative h-dvh overflow-hidden">
      <FlowLoader projectId={useProjectId()}>{(data) => <Connector {...data} />}</FlowLoader>
      <div className="absolute left-4 top-4 z-20 flex max-w-[60%] items-center gap-1">{start}</div>
      <div className="absolute right-4 top-4 z-20">{end}</div>
    </main>
  );
}
