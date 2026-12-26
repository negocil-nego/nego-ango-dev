import type { Metadata } from "next";
import { DocCode } from "../_docs/DocCode";
import dark from "../_docs/imagens/react-dark.webp";
import light from "../_docs/imagens/react-light.webp";
import { C, DocHeader, Note, Section, Step, Steps, Table, ThemeShots } from "../_docs/parts";
import { ColorTable, CredentialsStep, SecuritySection, WebhookStep } from "../_docs/shared";
import * as samples from "./samples";

export const metadata: Metadata = {
  title: "SDK React · Nego Ango",
  description: "Instalar o SDK React e mudar o tema com createTheme.",
};

export default function ReactPage() {
  return (
    <>
      <DocHeader title="Começar com o React">
        O SDK mostra os serviços do projecto num painel dentro da sua página. Um componente carrega
        a lista, valida o formulário e envia o pedido.
      </DocHeader>

      <Section id="instalacao" title="Instalação">
        <Steps>
          <CredentialsStep />
          <Step title="Instale o pacote">
            Requer React 18 ou superior.
            <DocCode file="Terminal" code={samples.install} />
            <Note>
              O SDK ainda não está publicado no npm. Até lá, está na pasta <C>libs/react_sdk</C> do
              repositório.
            </Note>
          </Step>
          <Step title="Mostre os serviços">
            Ponha o <C>NegoAngoFlow</C> onde quer que o painel apareça. A linha{" "}
            <C>&quot;use client&quot;</C> só faz falta no Next.js.
            <DocCode file="Pagamento.tsx" code={samples.use} />
          </Step>
          <WebhookStep />
        </Steps>
      </Section>

      <Section id="tema" title="Tema">
        <p className="text-muted">
          A lógica é a dos SDKs móveis: um só objecto com as cores e os estilos de cada componente,
          criado com <C>createTheme</C>. As cores têm os mesmos nomes nos três SDKs.
        </p>
        <ThemeShots light={light} dark={dark} />
      </Section>

      <Section id="modos" title="Claro e escuro">
        <p className="text-muted">
          Sem indicar nada, o SDK é claro. Com <C>themeMode=&quot;system&quot;</C>, segue o
          computador ou o telemóvel. <C>props</C> são as propriedades do exemplo anterior.
        </p>
        <DocCode file="Pagamento.tsx" code={samples.modes} />
      </Section>

      <Section id="cores" title="Cores">
        <p className="text-muted">
          Indique só as cores que quer trocar. As outras vêm do tema claro, ou do escuro com{" "}
          <C>brightness: &quot;dark&quot;</C>.
        </p>
        <DocCode file="tema.ts" code={samples.colors} />
        <ColorTable header={false} />
      </Section>

      <Section id="componentes" title="Componentes">
        <p className="text-muted">
          Em <C>components</C>, junte estilos CSS a cada componente. Aplicam-se por cima dos que o
          SDK já tem.
        </p>
        <DocCode file="tema.ts" code={samples.components} />
        <Table
          head={["Em components", "O que muda"]}
          rows={[
            [<C key="c">panel</C>, "O painel onde as telas aparecem"],
            [<C key="c">card</C>, "Serviços e tipos de pedido"],
            [<C key="c">filledButton</C>, "Botão “Enviar”"],
            [<C key="c">outlinedButton</C>, "Botões “Tentar novamente” e “Fazer outro pedido”"],
            [<C key="c">input</C>, "Campos dos formulários"],
            [<C key="c">title</C>, "Título de cada tela"],
          ]}
        />
      </Section>

      <Section id="opcoes" title="Opções">
        <Table
          head={["Propriedade", "Descrição"]}
          rows={[
            [<C key="c">projectId, apiKey, apiPassword</C>, "Obrigatórias. Estão no separador Credenciais do projecto."],
            [<C key="c">baseUrl</C>, "Obrigatória. Endereço do backend."],
            [<C key="c">theme, darkTheme</C>, "Temas dos modos claro e escuro."],
            [<C key="c">themeMode</C>, "light por omissão, dark ou system."],
            [<C key="c">metadata</C>, "Dados seus, devolvidos no webhook com o pedido."],
            [<C key="c">className, style</C>, "Aplicados ao painel."],
            [<C key="c">onLoaded, onSubmitted, onError</C>, "Eventos do fluxo."],
          ]}
        />
      </Section>

      <SecuritySection />
    </>
  );
}
