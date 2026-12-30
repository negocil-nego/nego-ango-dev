"use client";

import { IconButton, setDark, signOut, useDark } from "@nego-ango/web-core";
import { Avatar } from "../_ui/avatar";
import { usePermissions } from "./use-permissions";

/** Ao fundo da barra lateral: quem entrou, o modo escuro e a saída. */
export function Account({ compact }: { compact: boolean }) {
  const { me: user } = usePermissions();
  const dark = useDark();
  return (
    <div
      className={`mt-auto flex items-center gap-2 border-t border-line pt-4 ${compact ? "lg:flex-col" : ""}`}
    >
      <Avatar name={user?.name ?? ""} />
      <p className={`min-w-0 flex-1 text-sm font-medium ${compact ? "lg:sr-only" : ""}`}>
        <span className="block truncate">{user?.name}</span>
        <span className="block truncate text-xs font-normal text-muted">{user?.adminRole?.name}</span>
      </p>
      <div className={`flex ${compact ? "lg:flex-col" : ""}`}>
        <IconButton
          icon={dark ? "sun" : "moon"}
          label={dark ? "Modo claro" : "Modo escuro"}
          onClick={() => setDark(!dark)}
        />
        <IconButton icon="logout" label="Sair" onClick={() => void signOut()} />
      </div>
    </div>
  );
}
