import type { DragEvent } from "react";

/** O que está a ser arrastado da paleta para o quadro. */
export type DragItem = { kind: "group"; name: string } | { kind: "service"; serviceId: string };

const DRAG_TYPE = "application/x-nego-ango";

export function readDragItem(event: DragEvent): DragItem | null {
  const text = event.dataTransfer.getData(DRAG_TYPE);
  return text ? (JSON.parse(text) as DragItem) : null;
}

export function acceptDrag(event: DragEvent) {
  if (!event.dataTransfer.types.includes(DRAG_TYPE)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
}

/** Atributos de um elemento da paleta que se pode arrastar. */
export function dragProps(item: DragItem) {
  return {
    draggable: true,
    onDragStart: (event: DragEvent) => {
      event.dataTransfer.setData(DRAG_TYPE, JSON.stringify(item));
      event.dataTransfer.effectAllowed = "copy";
    },
  };
}
