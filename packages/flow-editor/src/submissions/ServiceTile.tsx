import { Icon, ServiceLogo } from "@nego-ango/web-core";

/** O logótipo num fundo branco fixo, ou um ícone se o serviço não tiver logótipo. */
export function ServiceTile({ logo }: { logo?: string | null }) {
  return (
    <span className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white p-1 text-[#565d69]">
      {logo ? (
        <ServiceLogo logo={logo} className="max-h-full max-w-full" />
      ) : (
        <Icon name="services" className="size-4" />
      )}
    </span>
  );
}
