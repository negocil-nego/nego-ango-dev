import Image from "next/image";
import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { SdkTabs } from "./DocNav";

/** As peças com que as três páginas são escritas. */
export function DocHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header>
      <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">{children}</p>
      <SdkTabs />
    </header>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-16 scroll-mt-24 leading-7">
      <h2 className="mb-4 text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Steps({ children }: { children: ReactNode }) {
  return <ol className="mt-8 flex flex-col gap-10 [counter-reset:passo]">{children}</ol>;
}

export function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="grid gap-x-5 [counter-increment:passo] before:row-span-2 before:flex before:size-8 before:items-center before:justify-center before:rounded-md before:border before:border-line before:font-mono before:text-xs before:content-[counter(passo)] sm:grid-cols-[2rem_1fr]">
      <h3 className="font-semibold max-sm:mt-3">{title}</h3>
      <div className="min-w-0 text-muted">{children}</div>
    </li>
  );
}

export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-ink">
      {children}
    </code>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="my-5 rounded-lg border border-line bg-(--alt) px-4 py-3 text-sm leading-6 text-ink">
      {children}
    </p>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-5 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            {head.map((label) => (
              <th key={label} scope="col" className="py-2.5 pr-6 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, row) => (
            <tr key={row} className="border-b border-line align-top">
              {cells.map((cell, column) => (
                <td key={column} className="py-2.5 pr-6 leading-6 text-muted">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** O mesmo formulário nos dois temas. São capturas dos SDKs verdadeiros. */
export function ThemeShots({ light, dark }: { light: StaticImageData; dark: StaticImageData }) {
  const shots = [
    { image: light, label: "Tema claro, usado por omissão" },
    { image: dark, label: "Tema escuro" },
  ];
  return (
    <div className="my-6 grid grid-cols-2 gap-4 sm:gap-6">
      {shots.map(({ image, label }) => (
        <figure key={label}>
          <Image src={image} alt={`Formulário com o ${label.toLowerCase()}`} className="w-full rounded-2xl border border-line" />
          <figcaption className="mt-2 text-sm text-muted">{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}
