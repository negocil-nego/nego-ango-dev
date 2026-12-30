import { allGroups } from "./catalog-data";
import { Logo } from "./Logo";

export function Catalog() {
  return (
    <section id="services" className="site-alt scroll-mt-12">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <h2 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
          Comece com os serviços do catálogo
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          Ligue-os ao seu projecto e receba cada pedido no seu sistema. Ainda não há integração
          directa com estas empresas.
        </p>
        <dl className="mt-12 border-b border-line">
          {allGroups.map((group) => (
            <div
              key={group.name}
              className="grid gap-4 border-t border-line py-5 md:grid-cols-[16rem_1fr] md:items-center"
            >
              <dt className="font-semibold">{group.name}</dt>
              <dd className="flex flex-wrap gap-x-8 gap-y-3">
                {group.services.map((service) => (
                  <span key={service.name} className="flex items-center gap-3 md:w-44">
                    <Logo service={service} className="h-11 w-16 border border-line" />
                    {service.name}
                  </span>
                ))}
              </dd>
            </div>
          ))}
          <div className="grid gap-4 border-t border-line py-5 md:grid-cols-[16rem_1fr] md:items-center">
            <dt className="font-semibold">Os seus serviços</dt>
            <dd className="text-muted">
              Falta algum? Crie-o com o formulário que precisar. A nossa equipa aprova-o antes de
              poder ser publicado.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
