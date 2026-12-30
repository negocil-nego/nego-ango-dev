import type { User } from "@nego-ango/web-core";
import { formatDate } from "@nego-ango/web-core";
import { Avatar } from "../_ui/avatar";
import { AccessControls, AccessState } from "./access-controls";
import type { Access } from "./use-access";

/** Um cartão por conta. */
export function UserBoard({ users, access }: { users: User[]; access: Access }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-4">
      {users.map((user) => (
        <li key={user.id} className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5">
          <div className="flex items-start justify-between gap-2">
            <Avatar large name={user.name} />
            <AccessState active={user.active} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
            <p className="mt-1 text-xs text-muted">Desde {formatDate(user.createdAt)}</p>
          </div>
          <div className="mt-auto border-t border-line pt-3 *:justify-between">
            <AccessControls user={user} access={access} />
          </div>
        </li>
      ))}
    </ul>
  );
}
