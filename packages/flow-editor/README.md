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
| `src/connect/FloatingActions.tsx` e `ZoomControls.tsx` | Botões do topo e a ampliação |
| `src/connect/nodes.tsx` | Aspecto dos grupos, sem edição |
| `src/editor/Editor.tsx` | Junta a barra, a paleta, o quadro e o inspector |
| `src/editor/useGraph.ts`, `useBoard.ts` e `useDraft.ts` | O desenho, os gestos no quadro, e guardar e publicar |
| `src/editor/EditorBar.tsx` e `Toolbar.tsx` | A barra de topo e os botões. O Guardar só aparece quando há alterações |
| `src/editor/useKeepVisible.ts` | Desloca o quadro se a coluna da direita tapar o grupo escolhido |
| `src/palette/` | Coluna da esquerda e arrastar |
| `src/nodes.tsx` | Aspecto do início e dos grupos no quadro |
| `src/inspector/` | Coluna da direita, só visível com um grupo escolhido |
| `src/editor.css` | Põe as cores da aplicação no quadro do React Flow |
| `src/projects/` | Lista de projectos, credenciais, submissões e definições |
| `src/projects/ProjectHome.tsx` | Primeira página depois de entrar: escolhe o projecto a abrir |
| `src/projects/ProjectSwitcher.tsx` | Selector para trocar de projecto ou criar outro |
| `src/projects/ProjectGate.tsx` | Mostra o ecrã de criação enquanto não houver projectos |
| `src/projects/unsaved.ts` | Avisa antes de sair do editor com alterações por guardar |
| `src/projects/Empty.tsx` | O que aparece a quem ainda não tem projectos |
| `src/projects/NewProjectDialog.tsx` | Janela que cria um projecto e abre o editor |
| `src/projects/last-project.ts` | Lembra, neste browser, o último projecto aberto |

O `FlowConnector` recebe `start` e `end`, o que a aplicação põe nos cantos de cima: o menu com o selector de projectos, e a conta.

A regra de só ligar serviços está no ecrã. O backend ainda aceita formulários alterados pelo dono do projecto.

A pré-visualização usa o `FlowView` do [SDK React](../../libs/react_sdk/README.md), por isso mostra as telas verdadeiras desse SDK.

## Testes

```bash
pnpm --filter @nego-ango/flow-editor test
```
