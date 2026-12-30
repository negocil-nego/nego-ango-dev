"use client";

import { useMemo } from "react";
import type { CSSProperties } from "react";
import { createClient } from "./client/index.js";
import type { NegoAngoError } from "./client/index.js";
import { FlowPanel } from "./components/FlowPanel.js";
import { LoadError } from "./components/LoadError.js";
import { FlowView } from "./FlowView.js";
import { useProject } from "./hooks/useProject.js";
import type { ThemeProps } from "./theme/index.js";
import type { Project, Submission } from "./types.js";

export interface NegoAngoFlowProps extends ThemeProps {
  projectId: string;
  apiKey: string;
  /** Senha gerada com a chave do projecto. Nunca a senha da sua conta. */
  apiPassword: string;
  /** Endereço do backend. Por omissão, o que o projecto escolheu no editor. */
  baseUrl?: string;
  /** Dados seus, devolvidos no webhook junto com a submissão. */
  metadata?: Record<string, string>;
  className?: string;
  style?: CSSProperties;
  onLoaded?: (project: Project) => void;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

export function NegoAngoFlow({
  projectId,
  apiKey,
  apiPassword,
  baseUrl,
  metadata,
  className,
  style,
  onLoaded,
  onSubmitted,
  onError,
  theme,
  darkTheme,
  themeMode,
}: NegoAngoFlowProps) {
  const client = useMemo(
    () => createClient({ projectId, apiKey, apiPassword, baseUrl }),
    [projectId, apiKey, apiPassword, baseUrl],
  );

  const { state, retry } = useProject(client, { onLoaded, onError });
  const panel = { className, style, theme, darkTheme, themeMode };

  if (state.status === "ready") {
    return (
      <FlowView
        {...panel}
        project={state.project}
        onSubmit={(input, idempotencyKey) => client.submit({ ...input, metadata }, idempotencyKey)}
        onSubmitted={onSubmitted}
        onError={onError}
      />
    );
  }

  return (
    <FlowPanel {...panel}>
      {state.status === "loading" ? (
        <p role="status">A carregar…</p>
      ) : (
        <LoadError message={state.error.message} onRetry={retry} />
      )}
    </FlowPanel>
  );
}
