"use client";

import { FlowLoader } from "./FlowLoader";
import { Editor } from "./editor/Editor";
import { useProjectId } from "./projects/ProjectNav";

/** Editor completo do projecto que está no endereço da página. É o modo editor do web-admin. */
export function CurrentFlowEditor() {
  return <FlowLoader projectId={useProjectId()}>{(data) => <Editor {...data} />}</FlowLoader>;
}
