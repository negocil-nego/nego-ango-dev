import { payments, publicServices } from "../_landing/catalog-data";
import { Logo } from "../_landing/Logo";

/** Do nó "Início" até ao telemóvel. O telemóvel tapa o fim das linhas. */
const edges = ["M96 60 C96 130 40 150 40 230 S90 330 160 330", "M96 60 C96 120 200 90 240 170"];

/**
 * Lado direito da janela: o fluxo ligado ao telemóvel onde os serviços aparecem. É só decoração:
 * esconde-se em ecrãs pequenos e dos leitores de ecrã. As cores são fixas, iguais nos dois modos.
 */
export function AuthArt() {
  return (
    <div
      aria-hidden
      className="relative hidden flex-col overflow-hidden bg-[#f5c400] text-[#141518] lg:flex"
    >
      {/* Meio círculo mais claro, atrás do telemóvel. */}
      <div className="absolute -bottom-40 left-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-[#ffd83d]" />
      <p className="auth-headline relative px-10 pt-16 text-4xl font-semibold leading-tight">
        Os seus serviços,
        <br />
        na sua aplicação.
      </p>
      <div className="relative mx-auto mt-8 h-[30rem] w-[26rem] shrink-0">
        <svg viewBox="0 0 416 480" className="absolute inset-0 size-full">
          {edges.map((path) => (
            <path key={path} d={path} className="auth-edge" />
          ))}
        </svg>
        <span className="absolute left-10 top-9 rounded-full bg-[#141518] px-5 py-2.5 text-sm font-semibold text-white">
          Início
        </span>
        <Phone />
        <div className="absolute -left-2 top-[15.5rem] flex items-center gap-2.5 rounded-xl bg-white py-3 pl-3 pr-4 text-sm font-medium shadow-xl">
          <span className="flex size-6 items-center justify-center rounded-full bg-[#f5c400]">
            <svg viewBox="0 0 16 16" className="size-3.5 fill-none stroke-[#141518] stroke-2">
              <path d="m3 8.5 3.2 3L13 4.5" />
            </svg>
          </span>
          Pedido enviado
        </div>
      </div>
    </div>
  );
}

/** O que o SDK mostra num telemóvel: os serviços por grupo, numa folha que sobe do fundo. */
function Phone() {
  return (
    <div className="absolute left-[8.5rem] top-20 h-[34rem] w-64 rotate-6 rounded-[2.5rem] bg-[#141518] p-2.5 shadow-2xl">
      <div className="flex h-full flex-col overflow-hidden rounded-[2rem] bg-[#565d69]">
        <div className="mx-auto mt-2.5 h-5 w-20 rounded-full bg-[#141518]" />
        <div className="mt-8 flex-1 rounded-t-3xl bg-white px-4 pt-3">
          <div className="mx-auto h-1 w-10 rounded-full bg-[#d9dee7]" />
          <p className="mt-4 font-semibold">Serviços</p>
          {[payments, publicServices].map((group) => (
            <div key={group.name} className="mt-4">
              <p className="text-xs text-[#565d69]">{group.name}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {group.services.slice(0, 2).map((service) => (
                  <div
                    key={service.name}
                    className="flex min-w-0 flex-col items-center gap-2 rounded-xl border border-[#d9dee7] px-1 py-3 text-xs font-medium"
                  >
                    <Logo service={service} className="h-9 w-14" />
                    <span className="w-full truncate text-center">{service.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
