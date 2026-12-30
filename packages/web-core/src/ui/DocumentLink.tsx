import type { StoredDocument } from "../api/types";
import { Icon } from "./Icon";

/** Abre um documento noutro separador. O endereço só funciona com a sessão de quem o pode ver. */
export function DocumentLink({ document }: { document: StoredDocument }) {
  return (
    <a
      href={document.url}
      target="_blank"
      rel="noreferrer"
      className="flex max-w-full items-center gap-1.5 py-0.5 text-sm text-link hover:underline"
    >
      <span className="truncate">{document.name}</span>
      <Icon name="open" className="size-3.5" />
    </a>
  );
}
