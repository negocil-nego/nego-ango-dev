"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { asNegoAngoError, createClient } from "./client.js";
import type { NegoAngoError } from "./client.js";
import { FlowView } from "./FlowView.js";
import { styles } from "./styles.js";
import type { Project, Submission } from "./types.js";

export interface NegoAngoFlowProps {
  projectId: string;
  apiKey: string;
  /** Senha gerada com a chave do projecto. Nunca a senha da sua conta. */
  apiPassword: string;
  /** Endereço do backend da plataforma. */
  baseUrl: string;
  /** Dados seus, devolvidos no webhook junto com a submissão. */
  metadata?: Record<string, string>;
  className?: string;
  style?: CSSProperties;
  onLoaded?: (project: Project) => void;
  onSubmitted?: (submission: Submission) => void;
  onError?: (error: NegoAngoError) => void;
}

type LoadState =
  | { status: "loading" }
  | { status: "failed"; error: NegoAngoError }
  | { status: "ready"; project: Project };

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
}: NegoAngoFlowProps) {
  const client = useMemo(
    () => createClient({ projectId, apiKey, apiPassword, baseUrl }),
    [projectId, apiKey, apiPassword, baseUrl],
  );

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  const callbacks = useRef({ onLoaded, onError });
  useEffect(() => {
    callbacks.current = { onLoaded, onError };
  });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });

    client.getProject(controller.signal).then(
      (project) => {
        if (controller.signal.aborted) return;
        setState({ status: "ready", project });
        callbacks.current.onLoaded?.(project);
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return;
        const error = asNegoAngoError(reason);
        setState({ status: "failed", error });
        callbacks.current.onError?.(error);
      },
    );
    return () => controller.abort();
  }, [client, attempt]);

  function content() {
    if (state.status === "loading") return <p role="status">A carregar…</p>;

    if (state.status === "failed") {
      return (
        <div role="alert">
          <p>{state.error.message}</p>
          <button type="button" style={styles.secondary} onClick={() => setAttempt((n) => n + 1)}>
            Tentar novamente
          </button>
        </div>
      );
    }

    return (
      <FlowView
        project={state.project}
        baseUrl={baseUrl}
        onSubmit={(input, idempotencyKey) => client.submit({ ...input, metadata }, idempotencyKey)}
        onSubmitted={onSubmitted}
        onError={onError}
      />
    );
  }

  return (
    <div className={className} style={{ ...styles.root, ...style }}>
      {content()}
    </div>
  );
}
