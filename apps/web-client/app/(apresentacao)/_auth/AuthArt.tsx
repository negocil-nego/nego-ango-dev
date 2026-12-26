/** Lado direito da janela. É só decoração: esconde-se em ecrãs pequenos e dos leitores de ecrã. */
export function AuthArt() {
  return (
    <div
      aria-hidden
      className="site-dark relative hidden flex-col overflow-hidden border-l border-line bg-gradient-to-b from-[#08090b] to-[#1b1a12] lg:flex"
    >
      <p className="auth-headline px-8 pt-24 text-center text-4xl font-semibold leading-tight">
        Desenhe o fluxo.
        <br />O SDK faz as telas.
      </p>
      <div className="relative ml-auto mr-20 mt-5 w-fit">
        <svg viewBox="0 0 16 16" className="absolute -left-4 -top-3 size-4 fill-accent">
          <path d="M1 1l14 5.5-6 2.5-2.5 6z" />
        </svg>
        <span className="block rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink">
          Publicar
        </span>
      </div>
      <svg viewBox="0 0 480 400" className="mt-auto w-full">
        <defs>
          <linearGradient id="auth-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3d4048" />
            <stop offset="1" stopColor="#24272d" />
          </linearGradient>
          <linearGradient id="auth-orbit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f5c400" stopOpacity="0" />
            <stop offset="0.6" stopColor="#f5c400" />
          </linearGradient>
        </defs>
        <text
          x="240"
          y="200"
          textAnchor="middle"
          className="fill-[#1c1d20] text-[190px] font-semibold tracking-tighter"
        >
          SDK
        </text>
        {/* Parte de trás da órbita, tapada pelo bloco. */}
        <ellipse cx="240" cy="255" rx="190" ry="34" fill="none" stroke="url(#auth-orbit)" strokeWidth="1.5" />
        {/* O bloco: face esquerda, face direita e topo. */}
        <path d="M160 160 L240 200 V400 H160 Z" fill="#131417" />
        <path d="M320 160 L240 200 V400 H320 Z" fill="#1d1f24" />
        <path
          d="M240 120 L320 160 L240 200 L160 160 Z"
          fill="url(#auth-top)"
          stroke="url(#auth-top)"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        {/* O contorno do fluxo à volta do bloco, com um nó em cada canto. */}
        <g fill="none" stroke="#6b7280" strokeWidth="1.5">
          <path d="M240 98 L352 158 L240 218 L128 158 Z" strokeDasharray="6 6" />
          <path d="M128 158 V400 M240 218 V400 M352 158 V400" strokeOpacity="0.5" />
        </g>
        <g fill="#a7abb3">
          <circle cx="240" cy="98" r="5" />
          <circle cx="352" cy="158" r="5" />
          <circle cx="240" cy="218" r="5" />
          <circle cx="128" cy="158" r="5" />
        </g>
        {/* Parte da frente da órbita, por cima do bloco. */}
        <path d="M50 255 A190 34 0 0 0 430 255" fill="none" stroke="#f5c400" strokeWidth="1.5" />
        <path d="M232 276 L258 289 L232 302 Z" fill="#f5c400" />
      </svg>
    </div>
  );
}
