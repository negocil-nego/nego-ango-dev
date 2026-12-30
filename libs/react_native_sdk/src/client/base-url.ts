import type { Project } from '../types';
import { isRecord } from './errors';

/** O backend da plataforma. Sabe que backend cada projecto escolheu no botão SDKs do editor. */
export const platformUrl = 'https://nego-ango-dev-backend.onrender.com';

const trim = (url: string) => url.replace(/\/+$/, '');

/**
 * Devolve a função que diz que backend usar: o indicado no código ou, na falta dele, o do projecto.
 * `ask` pergunta à plataforma. A resposta fica guardada; um erro não, para se poder tentar de novo.
 */
export function createBaseUrl(
  given: string | undefined,
  ask: (platform: string, signal?: AbortSignal) => Promise<unknown>
) {
  let known = given ? trim(given) : null;

  return async function baseUrl(signal?: AbortSignal): Promise<string> {
    if (known !== null) return known;
    const body = await ask(platformUrl, signal);
    const chosen =
      isRecord(body) && typeof body.baseUrl === 'string'
        ? trim(body.baseUrl)
        : '';
    known = chosen || platformUrl;
    return known;
  };
}

/** Completa os logótipos que vêm sem endereço, para as telas não precisarem de saber o backend. */
export function withFullLogos(project: Project, baseUrl: string): Project {
  const full = (logo?: string | null) =>
    logo?.startsWith('/') ? baseUrl + logo : logo;
  return {
    ...project,
    groups: project.groups.map((group) => ({
      ...group,
      services: group.services.map((service) => ({
        ...service,
        logo: full(service.logo),
      })),
    })),
  };
}
