"use client";

import { useReactFlow, useViewport } from "@xyflow/react";
import { boardFit } from "./useConnections";

const buttonClass = "flex size-8 items-center justify-center rounded-full hover:bg-accent-soft";

/** Ampliar, reduzir e, ao clicar na percentagem, ver o fluxo todo. */
export function ZoomControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();
  return (
    <div className="absolute bottom-4 right-4 z-10 flex items-center rounded-full border border-line bg-surface p-0.5 text-sm shadow-sm">
      <button
        type="button"
        aria-label="Reduzir"
        className={buttonClass}
        onClick={() => void zoomOut()}
      >
        −
      </button>
      <button
        type="button"
        title="Ver tudo"
        className="h-8 w-14 rounded-full text-xs font-medium tabular-nums hover:bg-accent-soft"
        onClick={() => void fitView(boardFit())}
      >
        {Math.round(zoom * 100)}%<span className="sr-only">, ver tudo</span>
      </button>
      <button
        type="button"
        aria-label="Ampliar"
        className={buttonClass}
        onClick={() => void zoomIn()}
      >
        +
      </button>
    </div>
  );
}
