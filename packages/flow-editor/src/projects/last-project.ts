/** Lembra, neste browser, o último projecto aberto. */
const key = "nego-ango-ultimo-projecto";

export function rememberProject(id: string) {
  try {
    localStorage.setItem(key, id);
  } catch {
    // Sem armazenamento, abre-se o projecto mais recente.
  }
}

export function lastProject(): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
