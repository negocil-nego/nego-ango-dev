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
| `/documents` | Contratos, pessoas e empresas por aprovar ou recusar. Aprovar um contrato tira o serviço do modo de teste |
| `/d/[code]` | Link curto de um documento |
| `/services` | Criar, alterar, suspender e repor serviços |
| `/groups` | Grupos da paleta e a sua ordem |
| `/forms` | Formulários base, que se copiam para os serviços |
| `/users` | Mudar o perfil ou desactivar contas |
| `/deliveries` | Webhooks que falharam todas as tentativas, com reenvio |
| `/audit` | O que cada administrador alterou |
| `/editor` | Modo editor |

## Criar um formulário com campos dependentes

Em `/forms`, ou dentro de um serviço em `/services`:

1. Acrescente um campo do tipo **Lista de opções**, como “Serviços”. O valor de cada opção é criado a partir do nome. Pode colar uma lista inteira, com uma opção por linha.
2. Acrescente um campo do tipo **Lista que muda com outro campo** (`switch`), como “Operação”. Escolha o campo com que muda e preencha as opções de cada caso.
3. Em qualquer campo, **Só se preenche depois de** define o `dependenceFormId`.
4. As setas mudam a ordem. Um campo não passa para antes daquele de que depende.
5. **Experimentar** abre o formulário no SDK React, antes de guardar.

É a mesma estrutura dos [ficheiros de seed](../backend/src/main/resources/db/seed/README.md). O **Código** do serviço corresponde ao `value`.

## Como o código está organizado

- `app/(painel)/admin-shell.tsx`: cabeçalho e troca de modo.
- `app/(painel)/<página>/`: o `page.tsx` monta a página e os ficheiros ao lado contêm a lista, o formulário e as janelas. Cada ficheiro tem no máximo 100 linhas.
- `app/(painel)/editor/`: páginas do modo editor. Só chamam o [`packages/flow-editor`](../../packages/flow-editor/README.md).
- `lib/use-action.ts`: corre uma acção, mostra o erro e evita cliques repetidos.
- `lib/session.ts`: exige o perfil `ADMIN`.

Os componentes visuais e a sessão vêm do [`packages/web-core`](../../packages/web-core/README.md) e funcionam como está explicado no [README do web-client](../web-client/README.md).

## Nome e logótipo

A plataforma chama-se **Ovikele**. O logótipo está em `public/logo.svg` e aparece através do componente `Brand` do [`web-core`](../../packages/web-core/README.md). Os ícones do browser são o `app/favicon.ico`, só com o quadrado central para se ler em tamanho pequeno, e o `app/apple-icon.png`. Os nomes técnicos, como `@nego-ango/react`, não mudaram.

## Publicar na Vercel

Crie um segundo projecto com **Root Directory** `apps/web-admin` e as mesmas variáveis do `web-client`.
