"use client";

/** Última tela do telemóvel: a confirmação. */
export function PhoneSent({ name, onRestart }: { name: string; onRestart: () => void }) {
  return (
    <div role="status" className="flex h-full flex-col items-center justify-center text-center">
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        className="mb-4 size-12 fill-none stroke-signal stroke-2"
      >
        <circle cx="24" cy="24" r="22" />
        <path d="m16 24 6 6 11-12" strokeWidth="3" />
      </svg>
      <p className="font-semibold">Pedido enviado</p>
      <p className="mt-1 text-xs text-muted">Recebemos o seu pedido de {name}.</p>
      <button
        type="button"
        onClick={onRestart}
        className="mt-5 h-10 rounded-lg border border-signal px-5 text-sm font-semibold"
      >
        Fazer outro pedido
      </button>
    </div>
  );
}
