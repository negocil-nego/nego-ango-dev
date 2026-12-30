import Link from "next/link";
import { TechIcon } from "../../_site/TechIcon";
import type { Tech } from "../../_site/TechIcon";

const technologies: { name: Tech; docs: string; text: string; packageName: string }[] = [
  {
    name: "React",
    docs: "/react",
    text: "Para aplicações web. Um componente que mostra os serviços dentro da sua página.",
    packageName: "@nego-ango/react",
  },
  {
    name: "React Native",
    docs: "/react-native",
    text: "Para Android e iOS. Os serviços abrem num painel que sobe do fundo do ecrã.",
    packageName: "@nego-ango/react-native",
  },
  {
    name: "Flutter",
    docs: "/flutter",
    text: "Para Android e iOS. Uma função abre o painel e devolve o pedido enviado.",
    packageName: "nego_ango_flutter",
  },
];

/** As tecnologias com SDK, cada uma com ligação para a documentação. */
export function Technologies() {
  return (
    <section id="tecnologias" className="mx-auto max-w-6xl scroll-mt-12 px-4 py-20 sm:px-6 sm:py-24">
      <h2 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
        Funciona com a tecnologia da sua aplicação
      </h2>
      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {technologies.map(({ name, docs, text, packageName }) => (
          <li key={name} className="relative flex flex-col rounded-2xl border border-line p-6 transition hover:border-muted">
            <TechIcon name={name} className="size-9" />
            <h3 className="mt-5 text-xl font-semibold tracking-tight">{name}</h3>
            <p className="mt-2 text-muted">{text}</p>
            <p className="mb-6 mt-4 font-mono text-sm text-muted">{packageName}</p>
            {/* O after estende a ligação ao cartão todo. */}
            <Link
              href={docs}
              className="mt-auto text-sm font-medium text-(--link) underline underline-offset-2 after:absolute after:inset-0 after:rounded-2xl"
            >
              Ver a documentação<span className="sr-only"> do SDK {name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
