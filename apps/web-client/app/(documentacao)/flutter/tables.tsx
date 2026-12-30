import { C, Table } from "../_docs/parts";

/** O que muda em cada componente do tema. */
export function ComponentsTable() {
  return (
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
  );
}

/** As opções do SDK. */
export function OptionsTable() {
  return (
    <Table
      head={["Parâmetro", "Descrição"]}
      rows={[
        [<C key="c">projectId, apiKey, apiPassword</C>, "Obrigatórios. Estão no botão SDKs do editor."],
        [<C key="c">baseUrl</C>, "Opcional. Por omissão, o backend escolhido no botão SDKs."],
        [<C key="c">theme, darkTheme</C>, "Temas dos modos claro e escuro."],
        [<C key="c">themeMode</C>, "ThemeMode.light por omissão."],
        [<C key="c">metadata</C>, "Dados seus, devolvidos no webhook com o pedido."],
        [<C key="c">onSubmitted, onError</C>, "Chamados logo que acontece, com o bottom sheet ainda aberto."],
      ]}
    />
  );
}
