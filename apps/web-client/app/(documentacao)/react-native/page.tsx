import type { Metadata } from "next";
import { DocCode } from "../_docs/DocCode";
import dark from "../_docs/imagens/react-native-dark.webp";
import light from "../_docs/imagens/react-native-light.webp";
import { C, DocHeader, Note, Section, Step, Steps, Table, ThemeShots } from "../_docs/parts";
import { ColorTable, CredentialsStep, SecuritySection, WebhookStep } from "../_docs/shared";
import * as samples from "./samples";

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
        <Table
          head={["Em components", "O que muda", "No Flutter"]}
          rows={[
            [<C key="c">appBar</C>, "Cabeçalho do bottom sheet", <C key="f">appBarTheme</C>],
            [<C key="c">card</C>, "Serviços e opções", <C key="f">cardTheme</C>],
            [<C key="c">filledButton</C>, "Botão “Enviar”: container e text", <C key="f">filledButtonTheme</C>],
            [<C key="c">outlinedButton</C>, "Botões “Tentar novamente” e “Fazer outro pedido”", <C key="f">outlinedButtonTheme</C>],
            [<C key="c">input</C>, "Campos dos formulários", <C key="f">inputDecorationTheme</C>],
            [<C key="c">title</C>, "Título de cada tela", <C key="f">textTheme.titleLarge</C>],
          ]}
        />
      </Section>

      <Section id="opcoes" title="Opções">
        <Table
          head={["Propriedade", "Descrição"]}
          rows={[
            [<C key="c">visible, onClose</C>, "Obrigatórias. Abrir e fechar."],
            [<C key="c">projectId, apiKey, apiPassword</C>, "Obrigatórias. Estão no separador Credenciais do projecto."],
            [<C key="c">baseUrl</C>, "Obrigatória. Endereço do backend. No emulador Android, use 10.0.2.2 em vez de localhost."],
            [<C key="c">theme, darkTheme</C>, "Temas dos modos claro e escuro."],
            [<C key="c">themeMode</C>, "light por omissão, dark ou system."],
            [<C key="c">metadata</C>, "Dados seus, devolvidos no webhook com o pedido."],
            [<C key="c">onLoaded, onSubmitted, onError</C>, "Eventos do fluxo."],
          ]}
        />
      </Section>

      <SecuritySection />
    </>
  );
}
