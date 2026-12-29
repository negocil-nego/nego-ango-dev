"use client";

import { useEffect, useState } from "react";
import type { FlowGraph, Project } from "@nego-ango/web-core";
import { api, errorMessage, fieldErrorsOf } from "@nego-ango/web-core";
import { setUnsaved } from "../projects/unsaved";

export type Result = { tone: "good" | "bad"; text: string };

/** Guarda e publica o fluxo, e avisa antes de se perder trabalho por guardar. */
export function useDraft(
  project: Project,
  graph: FlowGraph,
  onProjectChange: (project: Project) => void,
) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [savedGraph, setSavedGraph] = useState(() => JSON.stringify(graph));
  const dirty = JSON.stringify(graph) !== savedGraph;

  useEffect(() => {
    if (!dirty) return;
    setUnsaved(true);
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      setUnsaved(false);
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty]);

  // A confirmação desaparece sozinha; um erro fica até à próxima tentativa.
  useEffect(() => {
    if (result?.tone !== "good") return;
    const timer = setTimeout(() => setResult(null), 4000);
    return () => clearTimeout(timer);
  }, [result]);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setResult(null);
    try {
      setResult({ tone: "good", text: await action() });
    } catch (error) {
      const incomplete = Object.keys(fieldErrorsOf(error)).length > 0;
      setResult({
        tone: "bad",
        text: incomplete
          ? "Há um formulário ou campo sem nome, ou com uma chave inválida."
          : errorMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  async function saveDraft() {
    const saved = await api<Project>(`/client/projects/${project.id}/draft`, "PUT", {
      graph,
      revision: project.draftRevision,
    });
    setSavedGraph(JSON.stringify(graph));
    onProjectChange(saved);
  }

  const save = () =>
    run(async () => {
      await saveDraft();
      return "Rascunho guardado.";
    });

  const publish = () =>
    run(async () => {
      if (dirty) await saveDraft();
      const published = await api<Project>(`/client/projects/${project.id}/publish`, "POST");
      onProjectChange(published);
      return `Versão ${published.publishedVersion} publicada. Já está nos SDKs.`;
    });

  return { busy, dirty, result, save, publish };
}
