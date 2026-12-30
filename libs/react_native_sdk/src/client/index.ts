import type { Project, Submission, SubmissionInput } from '../types';
import { withFullLogos } from './base-url';
import { NegoAngoError, isRecord } from './errors';
import { createRequest } from './request';
import type { ClientOptions } from './request';

export { platformUrl } from './base-url';
export { NegoAngoError, asNegoAngoError } from './errors';
export type { NegoAngoErrorCode } from './errors';
export type { ClientOptions } from './request';

export interface NegoAngoClient {
  getProject(signal?: AbortSignal): Promise<Project>;
  submit(input: SubmissionInput, idempotencyKey: string): Promise<Submission>;
}

export function createClient(options: ClientOptions): NegoAngoClient {
  const { request, baseUrl } = createRequest(options);

  return {
    async getProject(signal) {
      const body = await request('', { method: 'GET' }, signal);
      if (!isRecord(body) || !Array.isArray(body.groups)) {
        throw new NegoAngoError(
          'server',
          'O serviço devolveu uma resposta inesperada.'
        );
      }
      return withFullLogos(body as unknown as Project, await baseUrl());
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
