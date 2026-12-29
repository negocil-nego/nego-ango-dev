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
| `/criar-conta`, `/entrar` | Conta e início de sessão |
| `/` | Apresentação, para quem não tem sessão |
| `/painel` | Primeira página depois de entrar. Abre o editor do último projecto usado ou, sem projectos, convida a criar o primeiro |
| `/projectos` | Lista de projectos |
| `/projectos/[id]` | Editor do fluxo, com pré-visualização, guardar e publicar |
| `/projectos/[id]/credenciais` | Id do projecto, chave e senha para os SDKs |
| `/projectos/[id]/submissoes` | Formulários recebidos e estado do webhook |
| `/projectos/[id]/definicoes` | Nome, endereço e segredo do webhook, eliminar |
| `/servicos` | Serviços próprios e envio para aprovação |

## Como o código está organizado

As páginas em `app/` são curtas. Quase tudo vem de dois pacotes partilhados com o `web-admin`:

- [`packages/web-core`](../../packages/web-core/README.md): botões, campos, sessão e pedidos ao backend.
- [`packages/flow-editor`](../../packages/flow-editor/README.md): editor e páginas do projecto.

O que é só desta aplicação:

- `app/(painel)/`: páginas com a barra de topo. Os parênteses fazem com que o nome não apareça no endereço.
- `app/_site/`: cores, letra e botão do modo escuro, iguais no site e no painel. Tem um [README](app/_site/README.md).
- `app/(painel)/servicos/`: serviços próprios do cliente.
- `app/(apresentacao)/`: página inicial, entrada e registo.
- `lib/session.ts`: nome do cookie e rotas do backend que esta aplicação pode chamar.
- `proxy.ts`: envia para `/entrar` quem não tem sessão.
- `app/api/session` e `app/api/backend`: a ponte para o backend.

## Como a sessão funciona

1. O formulário de entrada chama `/api/session`, no próprio Next.js.
2. O Next.js pede o token ao backend e guarda-o num cookie `httpOnly`, que o JavaScript da página não consegue ler.
3. As páginas chamam `/api/backend/client/...`. O Next.js junta o token e reencaminha o pedido.

Quem decide o acesso aos dados é sempre o backend. O `proxy.ts` só evita mostrar páginas vazias.

## Publicar na Vercel

Crie um projecto com **Root Directory** `apps/web-client` e defina `BACKEND_URL` e `NEXT_PUBLIC_BACKEND_URL` com o endereço do backend.

`pnpm start` corre em modo de produção, em que o cookie só segue por HTTPS. O Chrome aceita `http://localhost`, mas o Safari não. Para experimentar no Safari, use `pnpm dev`.
