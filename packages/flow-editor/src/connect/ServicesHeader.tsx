"use client";

import { IconButton } from "@nego-ango/web-core";

interface ServicesHeaderProps {
  search: string;
  onSearch: (text: string) => void;
  /** Se há algum grupo aberto. O botão fecha-os todos ou, se não houver, abre-os. */
  anyOpen: boolean;
  onToggleAll: () => void;
  onMinimize: () => void;
}

/** O topo da barra lateral: a pesquisa, o botão de todos os grupos e o de minimizar. */
export function ServicesHeader(props: ServicesHeaderProps) {
  const { search, onSearch, anyOpen, onToggleAll, onMinimize } = props;
  return (
    <div className="flex items-center p-2">
      <input
        type="search"
        aria-label="Procurar serviço"
        placeholder="Procurar serviço"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        className="mr-1 h-9 min-w-0 flex-1 rounded-xl bg-paper px-3 text-sm"
      />
      <IconButton
        icon={anyOpen ? "collapse-all" : "expand-all"}
        label={anyOpen ? "Fechar todos os grupos" : "Abrir todos os grupos"}
        // Durante uma pesquisa os grupos ficam sempre abertos.
        disabled={search.trim() !== ""}
        onClick={onToggleAll}
      />
      <IconButton icon="minimize" label="Minimizar" onClick={onMinimize} />
    </div>
  );
}
