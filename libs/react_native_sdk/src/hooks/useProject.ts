import { useEffect, useRef, useState } from 'react';
import { asNegoAngoError } from '../client';
import type { NegoAngoClient, NegoAngoError } from '../client';
import type { Project } from '../types';

export type LoadState =
  | { status: 'loading' }
  | { status: 'failed'; error: NegoAngoError }
  | { status: 'ready'; project: Project };

interface ProjectCallbacks {
  onLoaded?: (project: Project) => void;
  onError?: (error: NegoAngoError) => void;
}

/** Carrega o projecto. Volta a carregar quando o cliente muda ou quando se chama o retry. */
export function useProject(
  client: NegoAngoClient,
  { onLoaded, onError }: ProjectCallbacks
) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  const callbacks = useRef({ onLoaded, onError });
  useEffect(() => {
    callbacks.current = { onLoaded, onError };
  });

  useEffect(() => {
    const controller = new AbortController();
    client.getProject(controller.signal).then(
      (project) => {
        if (controller.signal.aborted) return;
        setState({ status: 'ready', project });
        callbacks.current.onLoaded?.(project);
      },
      (reason: unknown) => {
        if (controller.signal.aborted) return;
        const error = asNegoAngoError(reason);
        setState({ status: 'failed', error });
        callbacks.current.onError?.(error);
      }
    );
    return () => controller.abort();
  }, [client, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  return { state, retry };
}
