/** Diz se o editor aberto tem alterações por guardar, para quem muda de página o poder avisar. */
let unsaved = false;

export function setUnsaved(value: boolean) {
  unsaved = value;
}

/** Verdadeiro se nada se perde ou se a pessoa aceitou sair. */
export function canLeave(): boolean {
  return !unsaved || window.confirm("Tem alterações por guardar. Quer sair sem guardar?");
}

/** Para a propriedade `onNavigate` do Link. */
export function guardNavigation(event: { preventDefault: () => void }) {
  if (!canLeave()) event.preventDefault();
}
