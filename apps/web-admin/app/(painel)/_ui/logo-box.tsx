import type { ServiceLabel } from "@nego-ango/web-core";
import { Icon, ServiceLogo } from "@nego-ango/web-core";

/** Fundo branco nos dois modos, porque os logótipos foram desenhados para fundos claros. */
export function LogoBox({ logo, small = false }: { logo: string | null; small?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-line bg-white p-1 text-[#565d69] ${small ? "h-7 w-10 rounded-lg" : "h-11 w-16 rounded-xl"}`}
    >
      {logo ? (
        <ServiceLogo logo={logo} className="max-h-full max-w-full" />
      ) : (
        <Icon name="services" className="size-4" />
      )}
    </span>
  );
}

const SHOWN = 3;

/** Os primeiros serviços de um projecto, e quantos faltam mostrar. */
export function LogoRow({ services }: { services: ServiceLabel[] }) {
  if (services.length === 0) return <span className="text-xs text-muted">Sem serviços</span>;
  return (
    <span className="flex items-center gap-1" title={services.map(({ name }) => name).join(", ")}>
      {services.slice(0, SHOWN).map((service) => (
        <LogoBox key={service.id} small logo={service.logo} />
      ))}
      {services.length > SHOWN && (
        <span className="px-1 text-xs text-muted">+{services.length - SHOWN}</span>
      )}
      <span className="sr-only">{services.map(({ name }) => name).join(", ")}</span>
    </span>
  );
}
