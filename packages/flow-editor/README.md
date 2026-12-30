# @nego-ango/flow-editor

Os dois quadros da plataforma, mais as páginas de um projecto. O `web-client` usa o `FlowConnector`, onde só se ligam serviços. O `web-admin` usa o `CurrentFlowEditor`, onde também se alteram grupos e formulários. É um pacote interno, sem build.

## Como funciona

1. O `FlowLoader` lê o projecto e o catálogo no backend.
2. O `graph.ts` transforma o rascunho em nós e ligações do [React Flow](https://reactflow.dev).
3. No `web-client`, um clique num serviço liga-o ao fluxo e outro desliga-o. O serviço entra sempre no grupo que o admin lhe deu. No `web-admin`, a pessoa arrasta grupos e serviços da paleta, liga os grupos ao início e altera os formulários no painel da direita.
4. **Guardar** grava o rascunho. **Publicar** cria uma versão nova, que os SDKs passam a mostrar.

Só os grupos ligados ao início aparecem nas aplicações. A ordem de apresentação é a do quadro, de cima para baixo.

O rascunho leva um número de revisão. Se o mesmo projecto for alterado noutra janela, o backend recusa a gravação em vez de apagar o trabalho da outra.

## Como o código está organizado

Cada ficheiro tem no máximo 100 linhas e trata de uma só coisa. O `src/editor/FormPreview.tsx` é o botão “Experimentar” do `web-admin`.

| Ficheiro | Papel |
| --- | --- |
| `src/graph.ts` | Converte entre o que o backend guarda e o que o React Flow desenha |
| `src/FlowLoader.tsx` | Lê o projecto e o catálogo, para os dois quadros |
| `src/FlowEditor.tsx` | O editor completo, do `web-admin` |
| `src/connect/FlowConnector.tsx` e `Connector.tsx` | O quadro do `web-client` e o que flutua sobre ele |
| `src/connect/useConnections.ts` | Ligar e desligar serviços |
| `src/connect/ServicesPanel.tsx` e `ServiceToggle.tsx` | Barra lateral flutuante, que se pode minimizar |
| `src/connect/ServicesHeader.tsx` | O topo da barra: pesquisa, abrir ou fechar todos os grupos e minimizar |
| `src/connect/ServicesGroup.tsx` e `useCollapsedGroups.ts` | Um grupo da barra, que abre e fecha. Os grupos fechados ficam lembrados no browser, e uma pesquisa abre-os todos |
| `src/connect/FloatingActions.tsx` e `ZoomControls.tsx` | Botões do topo e a ampliação |
| `src/connect/nodes.tsx` | Aspecto dos grupos, sem edição |
| `src/connect/GroupService.tsx` | Um serviço dentro do cartão: estado, documento do contrato e retirar |
| `src/publisher/ContractDialog.tsx` e `useContracts.ts` | Janela do contrato e os contratos da conta |
| `src/publisher/ProfileForm.tsx`, `KindChoice.tsx` e `useProfileForm.ts` | Formulário de pessoa ou empresa |
| `src/publisher/usePublishGate.tsx` | Pede esses dados antes da primeira publicação |
| `src/publisher/Profile.tsx` e `ReviewNotice.tsx` | Página “Os meus dados” e o estado da análise |
| `src/publisher/ProjectReviewNote.tsx` | Aviso por baixo do quadro, enquanto o projecto não for aprovado |
| `src/editor/Editor.tsx` | Junta a barra, a paleta, o quadro e o inspector |
| `src/editor/useGraph.ts`, `useBoard.ts` e `useDraft.ts` | O desenho, os gestos no quadro, e guardar e publicar |
| `src/editor/EditorBar.tsx` e `Toolbar.tsx` | A barra de topo e os botões. O Guardar só aparece quando há alterações |
| `src/editor/useKeepVisible.ts` | Desloca o quadro se a coluna da direita tapar o grupo escolhido |
| `src/palette/` | Coluna da esquerda e arrastar |
| `src/nodes.tsx` | Aspecto do início e dos grupos no quadro |
| `src/inspector/` | Coluna da direita, só visível com um grupo escolhido |
| `src/editor.css` | Põe as cores da aplicação no quadro do React Flow |
| `src/sdk/SdkButton.tsx` e `SdkDialog.tsx` | Botão “SDKs” do quadro e a janela com `projectId`, `apiKey`, `apiPassword` e `baseUrl` |
| `src/sdk/ProjectIdField.tsx` e `CredentialFields.tsx` | Os valores e os pedidos ao backend. A página Credenciais do `web-admin` usa os mesmos |
| `src/sdk/ValueField.tsx` | Um valor com os botões de ícone: copiar, trocar e desactivar, com confirmação |
| `src/sdk/CopyAll.tsx` | Copia todos os valores de uma vez, um por linha |
| `src/sdk/useCredentials.ts` | Ler, criar e mudar credenciais no backend |
| `src/sdk/fresh-passwords.ts` | Senhas acabadas de gerar, em memória até a página ser recarregada |
| `src/submissions/Submissions.tsx` | Página de submissões: junta o resumo e a tabela |
| `src/submissions/SummaryCards.tsx` | O resumo: total, `StatusCard` (gráfico de pizza) e `TopServices` |
| `src/submissions/SubmissionList.tsx` | Pede as submissões ao backend e guarda os filtros e a página |
| `src/submissions/SubmissionFilters.tsx` | Os separadores por estado (`StatusTabs`) e os filtros em cápsula (`FilterChip`) |
| `src/submissions/SubmissionTable.tsx` e `SubmissionDialog.tsx` | A tabela, e a janela com tudo o que uma submissão tem |
| `src/submissions/filters.ts` | Transforma os filtros nos parâmetros do pedido |
| `src/submissions/statuses.tsx` e `submissions.css` | O nome e a cor de cada estado |
| `src/projects/` | Lista de projectos, credenciais e definições |
| `src/projects/ProjectHome.tsx` | Primeira página depois de entrar: escolhe o projecto a abrir |
| `src/projects/ProjectSwitcher.tsx` | Selector para trocar de projecto ou criar outro |
| `src/projects/ProjectGate.tsx` | Mostra o ecrã de criação enquanto não houver projectos |
| `src/projects/unsaved.ts` | Avisa antes de sair do editor com alterações por guardar |
| `src/projects/Empty.tsx` | O que aparece a quem ainda não tem projectos |
| `src/projects/NewProjectDialog.tsx` | Janela que cria um projecto e abre o editor |
| `src/projects/last-project.ts` | Lembra, neste browser, o último projecto aberto |

O `FlowConnector` recebe `start` e `end`, o que a aplicação põe nos cantos de cima: o logótipo com o selector de projectos, e o menu do avatar.

A regra de só ligar serviços está no ecrã. O backend ainda aceita formulários alterados pelo dono do projecto.

A pré-visualização usa o `FlowView` do [SDK React](../../libs/react_sdk/README.md), por isso mostra as telas verdadeiras desse SDK. A janela é o `src/editor/SdkPreview.tsx`, usada também pelo botão “Experimentar”.

## Contratos e publicação

Cada serviço ligado tem dois botões no cartão do grupo: o do documento e o de retirar. O botão do documento pulsa a vermelho enquanto falta enviá-lo e fica vermelho claro, parado, se for recusado. Enquanto o contrato não for aprovado no `web-admin`, o cartão mostra “Modo de teste” e os SDKs não deixam concluir a operação. A pré-visualização mostra o mesmo.

Na primeira publicação aparece “Quem está a publicar?”. As regras estão no [`publisher`](../../apps/backend/src/main/java/com/negocil/ango/dev/common/publisher/README.md) do backend, que as verifica sempre.

## O botão SDKs

O projecto nasce com os três valores que o SDK pede. O quarto, o `baseUrl`, é opcional no código: os SDKs lêem-no do projecto. Por omissão é o `NEXT_PUBLIC_BACKEND_URL` da aplicação, e pode ser editado (`BaseUrlField.tsx` e `BaseUrlForm.tsx`) para usar outro backend que conheça o mesmo projecto.

- **Trocar** gera um valor novo. **Desactivar** guarda o actual e pode ser anulado com **Activar**. As duas acções têm efeito imediato nas aplicações.
- A `apiKey` e a `apiPassword` trocam-se em separado, mas desactivam-se juntas, porque uma não serve sem a outra.
- A `apiPassword` só se vê depois de ser gerada, porque o backend não a guarda. Ao recarregar a página fica escondida, e quem a perdeu troca-a.
- Cada valor tem o seu botão de copiar. O botão ao lado do título copia todos, no formato `nome: valor`, e deixa de fora a `apiPassword` se estiver escondida.
- Com várias credenciais, a janela mostra a mais recente que esteja activa. As outras continuam válidas, mas só se vêem na página Credenciais do modo editor do `web-admin`, para os projectos do próprio administrador.

## Submissões

O resumo conta sempre o projecto inteiro. Os filtros só mudam a tabela, e a pesquisa procura no nome do serviço, no do formulário e nos valores preenchidos. Quem filtra é o [backend](../../apps/backend/src/main/java/com/negocil/ango/dev/client/submission/README.md), porque o browser só tem uma página de 25 linhas de cada vez.

O `web-admin` mostra a mesma página no modo editor.

## Testes

```bash
pnpm --filter @nego-ango/flow-editor test
```
