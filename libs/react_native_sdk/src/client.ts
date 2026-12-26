import type {
  Credentials,
  Project,
  Submission,
  SubmissionInput,
} from './types';

export type NegoAngoErrorCode =
  | 'invalid_credentials'
  | 'not_found'
  | 'rate_limited'
  | 'invalid_submission'
  | 'network'
  | 'server';

export class NegoAngoError extends Error {
  readonly code: NegoAngoErrorCode;
  /** Mensagens por campo, quando o backend recusa os valores. */
  readonly fieldErrors: Record<string, string>;

  constructor(
    code: NegoAngoErrorCode,
    message: string,
    fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'NegoAngoError';
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function asNegoAngoError(error: unknown): NegoAngoError {
  return error instanceof NegoAngoError
    ? error
    : new NegoAngoError('server', 'Ocorreu um erro inesperado.');
}

export interface ClientOptions extends Credentials {
  /** Endereço do backend da plataforma. */
  baseUrl: string;
  /** Tempo máximo de cada pedido, em milissegundos. */
  timeout?: number;
}

export interface NegoAngoClient {
  getProject(signal?: AbortSignal): Promise<Project>;
  submit(input: SubmissionInput, idempotencyKey: string): Promise<Submission>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toError(status: number, body: unknown): NegoAngoError {
  if (status === 401 || status === 403) {
    return new NegoAngoError(
      'invalid_credentials',
      'As credenciais do projecto não são válidas.'
    );
  }
  if (status === 404) {
    return new NegoAngoError(
      'not_found',
      'O projecto não existe ou não está publicado.'
    );
  }
  if (status === 429) {
    return new NegoAngoError(
      'rate_limited',
      'Demasiados pedidos. Aguarde um minuto.'
    );
  }
  if (status === 400 || status === 422) {
    const fieldErrors: Record<string, string> = {};
    if (isRecord(body) && isRecord(body.fieldErrors)) {
      for (const [key, message] of Object.entries(body.fieldErrors)) {
        if (typeof message === 'string') fieldErrors[key] = message;
      }
    }
    return new NegoAngoError(
      'invalid_submission',
      'Verifique os dados do formulário.',
      fieldErrors
    );
  }
  return new NegoAngoError(
    'server',
    'O serviço está indisponível. Tente novamente.'
  );
}

export function createClient(options: ClientOptions): NegoAngoClient {
  const { projectId, apiKey, apiPassword, timeout = 15_000 } = options;
  const root = `${options.baseUrl.replace(/\/+$/, '')}/api/public/projects/${encodeURIComponent(projectId)}`;

  async function request(
    path: string,
    init: RequestInit,
    signal?: AbortSignal
  ): Promise<unknown> {
    const controller = new AbortController();
    const abort = () => controller.abort();
    const timer = setTimeout(abort, timeout);
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort);

    try {
      const response = await fetch(root + path, {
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

  return {
    async getProject(signal) {
      const body = await request('', { method: 'GET' }, signal);
      if (!isRecord(body) || !Array.isArray(body.groups)) {
        throw new NegoAngoError(
          'server',
          'O serviço devolveu uma resposta inesperada.'
        );
      }
      return body as unknown as Project;
    },

    async submit(input, idempotencyKey) {
      const body = await request('/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(input),
      });
      if (!isRecord(body) || typeof body.submissionId !== 'string') {
        throw new NegoAngoError(
          'server',
          'O serviço devolveu uma resposta inesperada.'
        );
      }
      return { submissionId: body.submissionId };
    },
  };
}
