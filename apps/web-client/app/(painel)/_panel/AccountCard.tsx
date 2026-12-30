import type { User } from "@nego-ango/web-core";

/** Quem tem a sessão iniciada, no topo do menu. */
export function AccountCard({ user }: { user: User }) {
  return (
    <div className="mb-1.5 flex items-center gap-3 rounded-xl bg-accent-soft p-3">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-ink"
      >
        {user.name.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
    </div>
  );
}
