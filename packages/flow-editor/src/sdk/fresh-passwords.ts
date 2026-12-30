import type { Credential } from "@nego-ango/web-core";

/**
 * As senhas acabadas de gerar. O backend só guarda o resumo de cada uma, por isso ficam aqui,
 * em memória, até a página ser recarregada.
 */
const passwords = new Map<string, string>();

export function keepPassword({ id, apiPassword }: Credential) {
  if (apiPassword) passwords.set(id, apiPassword);
}

export function freshPassword(id: string): string | undefined {
  return passwords.get(id);
}
