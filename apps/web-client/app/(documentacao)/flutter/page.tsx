import type { Metadata } from "next";
import { DocCode } from "../_docs/DocCode";
import dark from "../_docs/imagens/flutter-dark.webp";
import light from "../_docs/imagens/flutter-light.webp";
import { C, DocHeader, Note, Section, Step, Steps, Table, ThemeShots } from "../_docs/parts";
import { ColorTable, CredentialsStep, SecuritySection, WebhookStep } from "../_docs/shared";
import * as samples from "./samples";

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
            <Note>
              O SDK ainda não está publicado no pub.dev. Até lá, indique a pasta{" "}
              <C>libs/flutter_sdk</C> com <C>path:</C> no <C>pubspec.yaml</C>.
            </Note>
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
        <Table
          head={["No ThemeData", "O que muda"]}
          rows={[
            [<C key="c">appBarTheme</C>, "Cabeçalho do bottom sheet"],
            [<C key="c">cardTheme</C>, "Serviços e opções"],
            [<C key="c">filledButtonTheme</C>, "Botão “Enviar”"],
            [<C key="c">outlinedButtonTheme</C>, "Botões “Tentar novamente” e “Fazer outro pedido”"],
            [<C key="c">inputDecorationTheme</C>, "Campos dos formulários"],
            [<C key="c">textTheme</C>, "titleLarge nos títulos, titleMedium nos grupos, titleSmall no nome dos campos"],
          ]}
        />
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
        <Table
          head={["Parâmetro", "Descrição"]}
          rows={[
            [<C key="c">projectId, apiKey, apiPassword</C>, "Obrigatórios. Estão no separador Credenciais do projecto."],
            [<C key="c">baseUrl</C>, "Obrigatório. Endereço do backend."],
            [<C key="c">theme, darkTheme</C>, "Temas dos modos claro e escuro."],
            [<C key="c">themeMode</C>, "ThemeMode.light por omissão."],
            [<C key="c">metadata</C>, "Dados seus, devolvidos no webhook com o pedido."],
            [<C key="c">onSubmitted, onError</C>, "Chamados logo que acontece, com o bottom sheet ainda aberto."],
          ]}
        />
      </Section>

      <SecuritySection />
    </>
  );
}
