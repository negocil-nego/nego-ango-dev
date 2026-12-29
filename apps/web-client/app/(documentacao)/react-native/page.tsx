import type { Metadata } from "next";
import { DocCode } from "../_docs/DocCode";
import dark from "../_docs/imagens/react-native-dark.webp";
import light from "../_docs/imagens/react-native-light.webp";
import { C, DocHeader, Note, Section, Step, Steps, ThemeShots } from "../_docs/parts";
import { ColorTable, CredentialsStep, SecuritySection, WebhookStep } from "../_docs/shared";
import * as samples from "./samples";
import { ComponentsTable, OptionsTable } from "./tables";

export const metadata: Metadata = {
  title: "SDK React Native · Nego Ango",
  description: "Instalar o SDK React Native e mudar o tema com createTheme.",
};

export default function ReactNativePage() {
  return (
    <>
      <DocHeader title="Começar com o React Native">
        O SDK abre os serviços do projecto num bottom sheet. É só TypeScript, sem código nativo, por
        isso não obriga a compilar de novo as partes Android e iOS.
      </DocHeader>

      <Section id="instalacao" title="Instalação">
        <Steps>
          <CredentialsStep />
          <Step title="Instale o pacote">
            Requer React 19 ou superior.
            <DocCode file="Terminal" code={samples.install} />
            <Note>
              O SDK ainda não está publicado no npm. Até lá, está na pasta{" "}
              <C>libs/react_native_sdk</C> do repositório.
            </Note>
          </Step>
          <Step title="Abra os serviços">
            Ponha o <C>NegoAngoSheet</C> no ecrã e controle-o com <C>visible</C>.
            <DocCode file="src/Pagamento.tsx" code={samples.use} />
          </Step>
          <WebhookStep />
        </Steps>
      </Section>

      <Section id="tema" title="Tema">
        <p className="text-muted">
          A lógica é a do <C>ThemeData</C> do Flutter: um só objecto com as cores e os estilos de
          cada componente, criado com <C>createTheme</C>. As cores têm os mesmos nomes nos dois SDKs.
        </p>
        <ThemeShots light={light} dark={dark} />
      </Section>

      <Section id="modos" title="Claro e escuro">
        <p className="text-muted">
          Sem indicar nada, o SDK é claro. Com <C>themeMode=&quot;system&quot;</C>, segue o
          telemóvel. <C>props</C> são as propriedades do exemplo anterior.
        </p>
        <DocCode file="src/Pagamento.tsx" code={samples.modes} />
      </Section>

      <Section id="cores" title="Cores">
        <p className="text-muted">
          Indique só as cores que quer trocar. As outras vêm do tema claro, ou do escuro com{" "}
          <C>brightness: &quot;dark&quot;</C>.
        </p>
        <DocCode file="src/tema.ts" code={samples.colors} />
        <ColorTable header />
      </Section>

      <Section id="componentes" title="Componentes">
        <p className="text-muted">
          Em <C>components</C>, junte estilos do React Native a cada componente. Aplicam-se por cima
          dos que o SDK já tem.
        </p>
        <DocCode file="src/tema.ts" code={samples.components} />
        <ComponentsTable />
      </Section>

      <Section id="opcoes" title="Opções">
        <OptionsTable />
      </Section>

      <SecuritySection />
    </>
  );
}
