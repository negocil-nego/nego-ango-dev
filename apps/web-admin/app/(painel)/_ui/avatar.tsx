/** A inicial de uma pessoa. O nome está sempre ao lado, por isso é só decoração. */
export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-surface ${large ? "size-14 text-xl" : "size-9 text-sm"}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
