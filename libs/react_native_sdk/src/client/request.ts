import type { Credentials } from '../types';
import { createBaseUrl } from './base-url';
import { NegoAngoError, toError } from './errors';

export interface ClientOptions extends Credentials {
  /** Endereço do backend. Por omissão, o que o projecto escolheu no editor. */
  baseUrl?: string;
  /** Tempo máximo de cada pedido, em milissegundos. */
  timeout?: number;
}

/** Prepara os pedidos HTTP: endereço, cabeçalhos com as credenciais, tempo máximo e erros. */
export function createRequest(options: ClientOptions) {
  const { projectId, apiKey, apiPassword, timeout = 15_000 } = options;
  const project = `/api/public/projects/${encodeURIComponent(projectId)}`;

  async function send(
    url: string,
    init: RequestInit,
    signal?: AbortSignal
  ): Promise<unknown> {
    const controller = new AbortController();
    const abort = () => controller.abort();
    const timer = setTimeout(abort, timeout);
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort);

    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
        credentials: 'omit',
        headers: {
          ...init.headers,
          'X-Api-Key': apiKey,
          'X-Api-Password': apiPassword,
        },
      });
      const body: unknown = await response.json().catch(() => null);
      // Uma interrupção durante a leitura do corpo não é uma resposta inválida.
      if (controller.signal.aborted) throw new Error('aborted');
      if (!response.ok) throw toError(response.status, body);
      return body;
    } catch (error) {
      if (error instanceof NegoAngoError) throw error;
      throw new NegoAngoError(
        'network',
        'Não foi possível contactar o serviço. Verifique a ligação.'
      );
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }

  const baseUrl = createBaseUrl(options.baseUrl, (platform, signal) =>
    send(`${platform}${project}/backend`, { method: 'GET' }, signal)
  );

  /** `path` começa depois do endereço do projecto. */
  async function request(
    path: string,
    init: RequestInit,
    signal?: AbortSignal
  ) {
    return send((await baseUrl(signal)) + project + path, init, signal);
  }

  return { request, baseUrl };
}
