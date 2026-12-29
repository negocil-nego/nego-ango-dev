# web-admin

Painel de administração da plataforma. Só entram contas com o perfil `ADMIN`.

## Arrancar

Precisa do [backend](../backend/README.md) a correr. Depois, na raiz do repositório:

```bash
pnpm install
pnpm dev:admin     # http://localhost:3001
```

Em desenvolvimento, entre com `yango.owner.seed@example.com` e a senha `admin-local-2026`.

## Os dois modos

A barra por baixo do cabeçalho alterna entre:

- **Gestão**, para administrar a plataforma.
- **Editor de fluxos**, o mesmo editor do `web-client`, com os projectos do próprio administrador.

| Endereço | O que faz |
| --- | --- |
| `/` | Serviços de clientes por aprovar ou rejeitar |
| `/servicos` | Criar, alterar, suspender e repor serviços |
| `/grupos` | Grupos da paleta e a sua ordem |
| `/formularios` | Formulários base, que se copiam para os serviços |
| `/utilizadores` | Mudar o perfil ou desactivar contas |
| `/entregas` | Webhooks que falharam todas as tentativas, com reenvio |
| `/auditoria` | O que cada administrador alterou |
| `/editor` | Modo editor |

## Como o código está organizado

- `app/(painel)/admin-shell.tsx`: cabeçalho e troca de modo.
- `app/(painel)/<página>/`: o `page.tsx` monta a página e os ficheiros ao lado contêm a lista, o formulário e as janelas. Cada ficheiro tem no máximo 100 linhas.
- `app/(painel)/editor/`: páginas do modo editor. Só chamam o [`packages/flow-editor`](../../packages/flow-editor/README.md).
- `lib/use-action.ts`: corre uma acção, mostra o erro e evita cliques repetidos.
- `lib/session.ts`: exige o perfil `ADMIN`.

Os componentes visuais e a sessão vêm do [`packages/web-core`](../../packages/web-core/README.md) e funcionam como está explicado no [README do web-client](../web-client/README.md).

## Publicar na Vercel

Crie um segundo projecto com **Root Directory** `apps/web-admin` e as mesmas variáveis do `web-client`.
