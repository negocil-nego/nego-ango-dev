"use client";

import { Brand } from "@nego-ango/web-core/brand";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { AuthArt } from "./AuthArt";

/**
 * Janela de entrada ou de registo. Está aberta enquanto o endereço for o dela.
 * Usa o dialog do browser, que já trata do foco e da tecla Escape.
 */
export function AuthDialog({
  title,
  description,
  question,
  other,
  children,
}: {
  title: string;
  description: string;
  question: string;
  other: { href: string; label: string };
  children: ReactNode;
}) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => router.push("/", { scroll: false });

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className="auth-dialog m-auto w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-3xl border border-line bg-paper text-ink backdrop:bg-black/70"
    >
      {/* Só o formulário desliza. Se deslizasse a janela toda, a barra tapava os cantos. */}
      <div className="grid max-h-[calc(100dvh-2rem)] lg:h-[46rem] lg:grid-cols-2">
        <div className="flex min-h-0 flex-col overflow-y-auto px-6 pb-8 pt-6 [scrollbar-width:thin] sm:px-8">
          <p className="text-lg">
            <Brand size={44} />
          </p>
          <div className="mx-auto my-auto w-full max-w-sm pt-8">
            <h2 id={titleId} className="text-3xl font-semibold">
              {title}
            </h2>
            <p className="mb-6 mt-2 text-sm text-muted">{description}</p>
            {children}
            <p className="mt-5 text-center text-sm">
              {question}{" "}
              <Link
                href={other.href}
                replace
                scroll={false}
                className="font-medium text-(--link) underline underline-offset-2"
              >
                {other.label}
              </Link>
            </p>
          </div>
        </div>
        <AuthArt />
      </div>
      {/* No fim do código, para o foco inicial ficar no primeiro campo. */}
      <button
        type="button"
        aria-label="Fechar"
        onClick={close}
        className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full text-muted hover:bg-accent-soft hover:text-ink lg:text-[#141518] lg:hover:bg-black/10 lg:hover:text-[#141518]"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 stroke-current stroke-2">
          <path d="m3 3 10 10M13 3 3 13" />
        </svg>
      </button>
    </dialog>
  );
}
