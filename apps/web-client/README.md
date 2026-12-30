# web-client

Aplicação onde os utilizadores criam projectos, desenham o fluxo de serviços e geram as credenciais para os SDKs. Feita em Next.js 16 e React 19.

## Arrancar

Precisa do [backend](../backend/README.md) a correr. Depois, na raiz do repositório:

```bash
pnpm install
pnpm dev:client     # http://localhost:3000
```

Os endereços do backend estão no `.env.example`. Só precisa de criar um `.env.local` se o backend não estiver em `http://localhost:8080`.

## Páginas

| Endereço | O que faz |
| --- | --- |
| `/sign-up`, `/sign-in` | Conta e início de sessão |
| `/` | Apresentação. Abre com e sem sessão |
| `/dashboard` | Primeira página depois de entrar. Abre o editor do último projecto usado ou, na falta dele, do mais recente |
| `/projects/[id]` | A página principal: o quadro onde se ligam serviços ao fluxo |
| `/projects/[id]/credentials` | `projectId` e todas as credenciais do projecto, para quem usa mais do que uma |
| `/projects/[id]/submissions` | Formulários recebidos e estado do webhook |
| `/projects/[id]/settings` | Nome, endereço e segredo do webhook, eliminar |
| `/services` | Serviços próprios e envio para aprovação |
| `/profile` | Dados de pessoa ou empresa pedidos a quem publica |
| `/d/[code]` | Link curto de um documento. Só abre para o dono e para os administradores |

Depois de entrar há só o quadro, de um lado ao outro do ecrã. A barra de serviços flutua à esquerda e pode ser minimizada. Aqui os utilizadores só ligam e desligam serviços; alterá-los é trabalho do `web-admin`.

Não existe uma lista de projectos: troca-se de projecto, ou cria-se outro, no selector do canto esquerdo. O botão **SDKs**, no topo, mostra o `projectId`, a `apiKey`, a `apiPassword` e o `baseUrl` a copiar para o SDK, e permite trocá-los ou desactivá-los. Credenciais, submissões, definições e serviços próprios ficam escondidos no menu ao lado dele, e têm um botão para voltar ao quadro. O endereço `/projects` leva também ao quadro.

Quem ainda não tem projectos não consegue usar o painel. Em qualquer endereço aparece o ecrã que cria o primeiro.

## Como o código está organizado

As páginas em `app/` são curtas. Quase tudo vem de dois pacotes partilhados com o `web-admin`:

- [`packages/web-core`](../../packages/web-core/README.md): botões, campos, sessão e pedidos ao backend.
- [`packages/flow-editor`](../../packages/flow-editor/README.md): editor e páginas do projecto.

O que é só desta aplicação:

- `app/(painel)/`: o quadro e as páginas do menu. Os parênteses fazem com que o nome não apareça no endereço.
- `app/(painel)/_panel/`: o menu (`PanelMenu`), a conta (`AccountMenu`), o logótipo que volta à página inicial (`HomeLink`), a moldura das outras páginas (`DetailPage`) e a barra de quem não tem projectos (`AccountBar`).
- `app/_site/`: cores, letra e botão do modo escuro, iguais no site e no painel. Tem um [README](app/_site/README.md).
- `app/(painel)/services/`: serviços próprios do cliente.
- `app/(apresentacao)/`: página inicial, entrada e registo.
- `lib/session.ts`: nome do cookie e rotas do backend que esta aplicação pode chamar.
- `proxy.ts`: envia para `/sign-in` quem não tem sessão. A página inicial e a documentação ficam de fora.
- `app/api/session` e `app/api/backend`: a ponte para o backend.

## Como a sessão funciona

1. O formulário de entrada chama `/api/session`, no próprio Next.js.
2. O Next.js pede o token ao backend e guarda-o num cookie `httpOnly`, que o JavaScript da página não consegue ler.
3. As páginas chamam `/api/backend/client/...`. O Next.js junta o token e reencaminha o pedido.

Quem decide o acesso aos dados é sempre o backend. O `proxy.ts` só evita mostrar páginas vazias.

## Nome e logótipo

A plataforma chama-se **Ovikele**. O logótipo está em `public/logo.svg` e aparece através do componente `Brand` do [`web-core`](../../packages/web-core/README.md). Os ícones do browser são o `app/favicon.ico`, só com o quadrado central para se ler em tamanho pequeno, e o `app/apple-icon.png`. Os nomes técnicos, como `@nego-ango/react`, não mudaram.

## Publicar na Vercel

Crie um projecto com **Root Directory** `apps/web-client` e defina `BACKEND_URL` e `NEXT_PUBLIC_BACKEND_URL` com o endereço do backend.

`pnpm start` corre em modo de produção, em que o cookie só segue por HTTPS. O Chrome aceita `http://localhost`, mas o Safari não. Para experimentar no Safari, use `pnpm dev`.
