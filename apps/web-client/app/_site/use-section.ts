import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/**
 * O id da secção que se está a ler: a última que já passou dos 40% de cima do ecrã.
 * Vazio antes da primeira e nas páginas que não têm estas secções.
 */
export function useSection(ids: string[]) {
  const current = () =>
    ids.findLast((id) => {
      const section = document.getElementById(id);
      return section && section.getBoundingClientRect().top <= window.innerHeight * 0.4;
    }) ?? "";
  return useSyncExternalStore(subscribe, current, () => "");
}
