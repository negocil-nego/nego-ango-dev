"use client";

import { useReactFlow } from "@xyflow/react";
import { useEffect } from "react";

const margin = 24;

/** A coluna da direita encolhe o quadro ao abrir. Se tapar o grupo escolhido, desloca o quadro. */
export function useKeepVisible(groupId: string | undefined) {
  const { getViewport, setViewport } = useReactFlow();

  useEffect(() => {
    if (!groupId) return;
    const frame = requestAnimationFrame(() => {
      const node = document.querySelector(`.react-flow__node[data-id="${CSS.escape(groupId)}"]`);
      const board = node?.closest(".react-flow");
      if (!node || !board) return;
      const hidden =
        node.getBoundingClientRect().right + margin - board.getBoundingClientRect().right;
      if (hidden <= 0) return;
      const { x, y, zoom } = getViewport();
      void setViewport({ x: x - hidden, y, zoom }, { duration: 150 });
    });
    return () => cancelAnimationFrame(frame);
  }, [groupId, getViewport, setViewport]);
}
