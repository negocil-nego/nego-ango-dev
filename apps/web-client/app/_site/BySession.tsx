import { cookies } from "next/headers";
import { Suspense } from "react";
import type { ReactNode } from "react";
import { session } from "@/lib/session";

interface BySessionProps {
  /** Para quem não entrou. Também aparece enquanto o cookie não foi lido. */
  guest: ReactNode;
  member: ReactNode;
}

/** Escolhe no servidor o que mostrar com e sem sessão. O resto da página continua estático. */
export function BySession(props: BySessionProps) {
  return (
    <Suspense fallback={props.guest}>
      <Choice {...props} />
    </Suspense>
  );
}

async function Choice({ guest, member }: BySessionProps) {
  const store = await cookies();
  return store.has(session.cookieName) ? member : guest;
}
