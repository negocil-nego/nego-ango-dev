import { C, Table } from "../_docs/parts";

/** O que muda em cada componente do tema. */
export function ComponentsTable() {
  return (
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
  );
}

/** As opções do SDK. */
export function OptionsTable() {
  return (
    <Table
      head={["Propriedade", "Descrição"]}
      rows={[
        [<C key="c">visible, onClose</C>, "Obrigatórias. Abrir e fechar."],
        [<C key="c">projectId, apiKey, apiPassword</C>, "Obrigatórias. Estão no botão SDKs do editor."],
        [<C key="c">baseUrl</C>, "Opcional. Por omissão, o backend escolhido no botão SDKs. Para um backend local no emulador Android, use 10.0.2.2 em vez de localhost."],
        [<C key="c">theme, darkTheme</C>, "Temas dos modos claro e escuro."],
        [<C key="c">themeMode</C>, "light por omissão, dark ou system."],
        [<C key="c">metadata</C>, "Dados seus, devolvidos no webhook com o pedido."],
        [<C key="c">onLoaded, onSubmitted, onError</C>, "Eventos do fluxo."],
      ]}
    />
  );
}
