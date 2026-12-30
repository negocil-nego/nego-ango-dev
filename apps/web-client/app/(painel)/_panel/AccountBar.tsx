import { AccountMenu } from "./AccountMenu";
import { HomeLink } from "./HomeLink";

/** Topo de quem ainda não tem projectos: só o logótipo e a conta. */
export function AccountBar() {
  return (
    <header className="flex items-center justify-between p-4">
      <HomeLink />
      <AccountMenu />
    </header>
  );
}
