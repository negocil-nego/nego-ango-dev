import type { Metadata } from "next";
import { DocCode } from "../_docs/DocCode";
import dark from "../_docs/imagens/flutter-dark.webp";
import light from "../_docs/imagens/flutter-light.webp";
import { C, DocHeader, Note, Section, Step, Steps, ThemeShots } from "../_docs/parts";
import { ColorTable, CredentialsStep, SecuritySection, WebhookStep } from "../_docs/shared";
import * as samples from "./samples";
import { ComponentsTable, OptionsTable } from "./tables";

export const metadata: Metadata = {
  title: "SDK Flutter · Nego Ango",
  description: "Instalar o SDK Flutter e mudar o tema com ThemeData.",
};

export default function FlutterPage() {
  return (
    <>
      <DocHeader title="Começar com o Flutter">
        O SDK abre os serviços do projecto num bottom sheet. Uma função mostra a lista, trata do
        formulário e devolve o pedido enviado.
      </DocHeader>

      <Section id="instalacao" title="Instalação">
        <Steps>
          <CredentialsStep />
          <Step title="Instale o pacote">
            Requer Flutter 3.47 ou superior. O <C>material_ui</C> traz o <C>ThemeData</C> usado nos
            temas.
            <DocCode file="Terminal" code={samples.install} />
          </Step>
          <Step title="Abra os serviços">
            Chame <C>showNegoAngoFlow</C>, por exemplo ao tocar num botão. Devolve <C>null</C> se a
            pessoa fechar sem enviar nada.
            <DocCode file="lib/pagar.dart" code={samples.use} />
            No Android, a versão de produção precisa da permissão{" "}
            <C>android.permission.INTERNET</C> no <C>AndroidManifest.xml</C>.
          </Step>
          <WebhookStep />
        </Steps>
      </Section>

      <Section id="tema" title="Tema">
        <p className="text-muted">
          O tema do SDK é um <C>ThemeData</C> normal do Flutter. Todas as telas vão buscar a ele as
          cores, os botões, os campos e os textos, por isso muda-se tudo num só sítio.
        </p>
        <ThemeShots light={light} dark={dark} />
      </Section>

      <Section id="modos" title="Claro e escuro">
        <p className="text-muted">
          <C>theme</C>, <C>darkTheme</C> e <C>themeMode</C> funcionam como os do{" "}
          <C>MaterialApp</C>. Sem indicar nada, o SDK é claro. Com <C>ThemeMode.system</C>, segue o
          telemóvel.
        </p>
        <DocCode file="lib/pagar.dart" code={samples.modes} />
      </Section>

      <Section id="cores" title="Cores">
        <p className="text-muted">
          Parta de <C>lightColors</C> ou <C>darkColors</C>, troque o que quiser e crie o tema com{" "}
          <C>NegoAngoTheme.from</C>. Os botões, cartões e campos acompanham.
        </p>
        <DocCode file="lib/tema.dart" code={samples.colors} />
        <ColorTable header />
      </Section>

      <Section id="componentes" title="Componentes">
        <p className="text-muted">
          Para mudar a forma, o tamanho ou a letra de um componente, use o <C>copyWith</C> do{" "}
          <C>ThemeData</C>.
        </p>
        <DocCode file="lib/tema.dart" code={samples.components} />
        <ComponentsTable />
        <h3 className="mt-10 font-semibold">Usar o tema da sua aplicação</h3>
        <p className="mt-2 text-muted">
          Se a aplicação já usa o <C>material_ui</C>, passe o tema dela e o SDK fica com o mesmo
          aspecto.
        </p>
        <DocCode file="lib/pagar.dart" code={samples.appTheme} />
        <Note>
          Se ainda usa o <C>flutter/material.dart</C>, o <C>ThemeData</C> dele é de outro tipo e não
          pode ser passado ao SDK. Importe o <C>material_ui</C> com <C>as mui</C> e crie o tema com{" "}
          <C>NegoAngoTheme.from</C>.
        </Note>
      </Section>

      <Section id="opcoes" title="Opções">
        <OptionsTable />
      </Section>

      <SecuritySection />
    </>
  );
}
