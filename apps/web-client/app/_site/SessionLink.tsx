import Link from "next/link";
import { BySession } from "./BySession";

/** "Criar conta" para quem não entrou e "Abrir o painel" para quem já tem sessão. */
export function SessionLink({ className }: { className: string }) {
  return (
    <BySession
      guest={
        <Link href="/sign-up" scroll={false} className={className}>
          Criar conta
        </Link>
      }
      member={
        <Link href="/dashboard" className={className}>
          Abrir o painel
        </Link>
      }
    />
  );
}
