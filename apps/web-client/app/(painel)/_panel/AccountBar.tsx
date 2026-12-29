import { Brand } from "@nego-ango/web-core";
import { AccountMenu } from "./AccountMenu";

/** Topo de quem ainda não tem projectos: só o logótipo e a conta. */
export function AccountBar() {
  return (
    <header className="flex items-center justify-between p-4">
      <Brand size={36} />
      <AccountMenu />
    </header>
  );
}
