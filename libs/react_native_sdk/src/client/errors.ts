export type NegoAngoErrorCode =
  | 'invalid_credentials'
  | 'not_found'
  | 'rate_limited'
  | 'invalid_submission'
  | 'test_mode'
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

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Traduz a resposta do backend para um erro com código e mensagem. */
export function toError(status: number, body: unknown): NegoAngoError {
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
  if (status === 409) {
    return new NegoAngoError(
      'test_mode',
      'Este serviço está em modo de teste e ainda não aceita pedidos.'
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
