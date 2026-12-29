# @nego-ango/flow-editor

O editor de arrastar e soltar, mais as páginas de um projecto. O `web-client` e o modo editor do `web-admin` usam-no tal como está. É um pacote interno, sem build.

## Como funciona

1. O `FlowEditor` lê o projecto e o catálogo no backend.
2. O `graph.ts` transforma o rascunho em nós e ligações do [React Flow](https://reactflow.dev).
3. A pessoa arrasta grupos e serviços da paleta, liga os grupos ao início e altera os formulários no painel da direita.
4. **Guardar** grava o rascunho. **Publicar** cria uma versão nova, que os SDKs passam a mostrar.

Só os grupos ligados ao início aparecem nas aplicações. A ordem de apresentação é a do quadro, de cima para baixo.

O rascunho leva um número de revisão. Se o mesmo projecto for alterado noutra janela, o backend recusa a gravação em vez de apagar o trabalho da outra.

## Como o código está organizado

Cada ficheiro tem no máximo 100 linhas e trata de uma só coisa.

| Ficheiro | Papel |
| --- | --- |
| `src/graph.ts` | Converte entre o que o backend guarda e o que o React Flow desenha |
| `src/FlowEditor.tsx` | Lê o projecto e o catálogo e abre o editor |
| `src/editor/Editor.tsx` | Junta a barra, a paleta, o quadro e o inspector |
| `src/editor/useGraph.ts`, `useBoard.ts` e `useDraft.ts` | O desenho, os gestos no quadro, e guardar e publicar |
| `src/palette/` | Coluna da esquerda e arrastar |
| `src/nodes.tsx` | Aspecto do início e dos grupos no quadro |
| `src/inspector/` | Coluna da direita |
| `src/editor.css` | Põe as cores da aplicação no quadro do React Flow |
| `src/projects/` | Lista de projectos, credenciais, submissões e definições |
| `src/projects/ProjectHome.tsx` | Primeira página depois de entrar: escolhe o projecto a abrir |
| `src/projects/Empty.tsx` | O que aparece a quem ainda não tem projectos |
| `src/projects/NewProjectDialog.tsx` | Janela que cria um projecto e abre o editor |
| `src/projects/last-project.ts` | Lembra, neste browser, o último projecto aberto |

A pré-visualização usa o `FlowView` do [SDK React](../../libs/react_sdk/README.md), por isso mostra as telas verdadeiras desse SDK.

## Testes

```bash
pnpm --filter @nego-ango/flow-editor test
```
