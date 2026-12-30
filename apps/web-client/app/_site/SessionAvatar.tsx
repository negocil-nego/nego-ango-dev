"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { stateLayer } from "./site-button";

/** A inicial de quem entrou. Leva ao painel. */
export function SessionAvatar() {
  const router = useRouter();
  const [name, setName] = useState("");

  useEffect(() => {
    let active = true;
    // Não usa o useApi, que perante uma sessão expirada tirava a pessoa da página inicial.
    async function load() {
      const response = await fetch("/api/backend/me");
      if (response.status === 401) {
        await fetch("/api/session", { method: "DELETE" });
        if (active) router.refresh();
      } else if (response.ok) {
        const user = (await response.json()) as { name: string };
        if (active) setName(user.name);
      }
    }
    // Sem ligação, fica o desenho em vez da inicial.
    load().catch(() => undefined);
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <Link
      href="/dashboard"
      aria-label="Abrir o painel"
      title={name || "Abrir o painel"}
      className={`flex size-10 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-ink transition hover:shadow-md ${stateLayer}`}
    >
      {name ? name.charAt(0).toUpperCase() : <PersonIcon />}
    </Link>
  );
}

function PersonIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" strokeLinecap="round" />
    </svg>
  );
}
