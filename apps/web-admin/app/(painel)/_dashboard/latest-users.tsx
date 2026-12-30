import type { User } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import { Avatar } from "../_ui/avatar";
import { LatestList } from "./latest-list";

export function LatestUsers({ users }: { users: User[] }) {
  return (
    <LatestList title="Últimos utilizadores" href="/users" empty="Ainda não há utilizadores.">
      {users.map((user) => (
        <li key={user.id} className="flex items-center gap-3 py-2.5">
          <Avatar name={user.name} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{user.name}</span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
          <span className="shrink-0 text-xs text-muted">{formatDate(user.createdAt)}</span>
        </li>
      ))}
    </LatestList>
  );
}
