# web-admin

Painel de administração da plataforma. Só entram contas com o perfil `ADMIN`, e cada uma vê os menus que o seu cargo permite.

## Arrancar

Precisa do [backend](../backend/README.md) a correr. Depois, na raiz do repositório:

```bash
pnpm install
pnpm dev:admin     # http://localhost:3001
```

Em desenvolvimento, entre com `yango.owner.seed@example.com` e a senha `admin-local-2026`.

## As páginas

A barra lateral divide-as por secções. No telemóvel, abre no botão do canto.

| Endereço | O que faz |
| --- | --- |
| `/` | Visão geral: totais, projectos que usam cada serviço de um grupo, projectos por estado e os 10 últimos utilizadores e projectos |
| `/projects` | Projectos de todas as contas, num quadro com uma coluna por estado ou em tabela |
| `/projects/[id]` | Um projecto, o dono, os contratos e os documentos, com os botões para aprovar ou recusar |
| `/users` | Criar contas do painel, mudar o cargo ou desactivar, em cartões ou em tabela |
| `/roles` | Criar cargos e escolher as permissões de cada um |
| `/documents` | Todos os contratos, pessoas e empresas por aprovar ou recusar |
| `/services` | Criar, alterar, suspender e repor serviços, em cartões por grupo ou em tabela |
| `/groups` | Grupos da paleta e a sua ordem |
| `/forms` | Formulários base, que se copiam para os serviços |
| `/reviews` | Serviços criados por clientes, por aprovar ou rejeitar |
| `/deliveries` | Webhooks que falharam todas as tentativas, com reenvio |
| `/audit` | O que cada administrador alterou |
| `/editor` | O mesmo editor do `web-client`, com os projectos do próprio administrador |
| `/d/[code]` | Link curto de um documento |

## Aprovar um projecto

| Estado | Quando |
| --- | --- |
| Em rascunho | Nunca foi publicado |
| Por aprovar | O dono publicou e espera resposta |
| Aprovado | Pode funcionar a sério. Publicar outra vez não volta a pedir aprovação |
| Recusado | O dono lê o motivo no editor. Quando publicar de novo, volta a “Por aprovar” |

Um serviço só sai do modo de teste com **as duas aprovações**: a do projecto e a do contrato com a empresa desse serviço. A página de detalhe avisa quando faltam documentos, mas deixa aprovar na mesma: os serviços sem contrato continuam em teste. As regras estão no [`publisher`](../backend/src/main/java/com/negocil/ango/dev/common/publisher/README.md) do backend.

## Cargos e permissões

1. Em `/roles`, crie um cargo e marque, em cada menu, se deixa **abrir** e se deixa **alterar**.
2. Em `/users`, use **Novo utilizador** e escolha o cargo. A senha aparece uma só vez, para entregar à pessoa.
3. Para mudar o cargo de alguém, use o selector na lista. “Cliente” tira o acesso ao painel.

O cargo **Administrador** tem sempre tudo e não se altera. Ninguém dá permissões que não tem.

Esconder um menu não protege nada: quem recusa os pedidos é o backend, em cada rota. As regras estão no [`role`](../backend/src/main/java/com/negocil/ango/dev/admin/role/README.md).

No código, o `_shell/nav.ts` diz a permissão de cada menu, o `_shell/use-permissions.ts` dá o `can("...")` e o `_shell/page-guard.tsx` fecha as páginas sem acesso, mesmo pelo endereço.

## Criar um formulário com campos dependentes

Em `/forms`, ou dentro de um serviço em `/services`:

1. Acrescente um campo do tipo **Lista de opções**, como “Serviços”. O valor de cada opção é criado a partir do nome. Pode colar uma lista inteira, com uma opção por linha.
2. Acrescente um campo do tipo **Lista que muda com outro campo** (`switch`), como “Operação”. Escolha o campo com que muda e preencha as opções de cada caso.
3. Em qualquer campo, **Só se preenche depois de** define o `dependenceFormId`.
4. As setas mudam a ordem. Um campo não passa para antes daquele de que depende.
5. **Experimentar** abre o formulário no SDK React, antes de guardar.

É a mesma estrutura dos [ficheiros de seed](../backend/src/main/resources/db/seed/README.md). O **Código** do serviço corresponde ao `value`.

## Como o código está organizado

- `app/(painel)/_shell/`: a barra lateral. Para acrescentar uma página, junte uma linha ao `nav.ts`, com a sua permissão. Aparece também na página dos cargos.
- `app/(painel)/_dashboard/`: a página inicial. Os gráficos (`column.tsx` e `pie.tsx`) são HTML e SVG, sem bibliotecas.
- `app/(painel)/_ui/`: o que várias páginas usam, como `DataTable`, `Tabs`, `ViewToggle` e `LogoBox`. O `use-view.ts` guarda no browser a escolha entre quadro e tabela.
- `app/(painel)/projects/`: cada coluna do quadro (`board-column.tsx`) lê os seus projectos, 20 de cada vez. Em `[id]/`, o `use-project-file.ts` lê tudo o que a página mostra e envia as respostas.
- `app/theme-sync.tsx`: aplica o modo escuro guardado antes de a página aparecer.
- `app/(painel)/<página>/`: o `page.tsx` monta a página e os ficheiros ao lado contêm a lista, o formulário e as janelas. Cada ficheiro tem no máximo 100 linhas.
- `app/(painel)/editor/`: páginas do modo editor. Só chamam o [`packages/flow-editor`](../../packages/flow-editor/README.md).
- `lib/use-action.ts`: corre uma acção, mostra o erro e evita cliques repetidos.
- `lib/session.ts`: exige o perfil `ADMIN`.

Os componentes visuais e a sessão vêm do [`packages/web-core`](../../packages/web-core/README.md) e funcionam como está explicado no [README do web-client](../web-client/README.md).

## Cores

São as da Ovikele, claras por omissão, com um botão para o modo escuro ao fundo da barra lateral. Vêm do `theme.css` do `web-core`. Só as cores dos estados estão aqui, no `app/status.css` (`--status-…`), e aparecem sempre com o nome do estado ao lado.

## Nome e logótipo

A plataforma chama-se **Ovikele**. O logótipo está em `public/logo.svg` e aparece através do componente `Brand` do [`web-core`](../../packages/web-core/README.md). Os ícones do browser são o `app/favicon.ico`, só com o quadrado central para se ler em tamanho pequeno, e o `app/apple-icon.png`. Os nomes técnicos, como `@nego-ango/react`, não mudaram.

## Publicar na Vercel

Crie um segundo projecto com **Root Directory** `apps/web-admin` e as mesmas variáveis do `web-client`.
