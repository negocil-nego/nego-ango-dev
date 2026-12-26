# @nego-ango/react

SDK React da plataforma Nego Ango Dev. Com o identificador do projecto, a chave da API e a senha, vai buscar os serviços do projecto ao backend e apresenta os formulários dentro da sua aplicação.

## Utilização

```tsx
import { NegoAngoFlow } from "@nego-ango/react";

export function Pagamento() {
  return (
    <NegoAngoFlow
      projectId="..."
      apiKey="..."
      apiPassword="..."
      baseUrl="https://endereco-do-backend"
      onSubmitted={({ submissionId }) => console.log("Submetido:", submissionId)}
      onError={({ code, message }) => console.error(code, message)}
    />
  );
}
```

Requer React 18 ou superior. No Next.js, o componente que define os callbacks tem de ser `"use client"`.

## Segurança

Numa aplicação web, qualquer visitante consegue ver a chave e a senha nas ferramentas do navegador. Por isso, `apiPassword` é uma senha gerada para o projecto, **nunca a senha da sua conta**. O backend deve limitar estas credenciais a ler os serviços publicados e submeter formulários.

`onSubmitted` indica que a plataforma recebeu o formulário, não que o pagamento foi feito. Confirme-o no seu servidor, através do webhook.

## Propriedades

| Propriedade | Obrigatória | Descrição |
| --- | --- | --- |
| `projectId` | Sim | Identificador do projecto. |
| `apiKey` | Sim | Chave da API do projecto. |
| `apiPassword` | Sim | Senha gerada com a chave. |
| `baseUrl` | Sim | Endereço do backend. |
| `metadata` | Não | Dados seus, devolvidos no webhook com a submissão. |
| `className`, `style` | Não | Aplicados ao elemento exterior. |
| `onLoaded`, `onSubmitted`, `onError` | Não | Eventos do fluxo. |

A aparência ajusta-se com as variáveis CSS `--nego-ango-accent`, `--nego-ango-border`, `--nego-ango-radius` e `--nego-ango-error`.

Para uma interface própria, use `createClient` e chame `getProject` e `submit`.

## Contrato com o backend

Todos os pedidos levam os cabeçalhos `X-Api-Key` e `X-Api-Password`. O backend tem de aceitar pedidos CORS com estes cabeçalhos e com `Idempotency-Key`.

- `GET /api/public/projects/{projectId}` devolve `{ id, name, groups: [{ id, name, services: [{ id, name, logo, forms: [{ id, name, fields }] }] }] }`, já pela ordem de apresentação.
- `POST /api/public/projects/{projectId}/submissions` recebe `{ serviceId, formId, values, metadata }` e devolve `{ submissionId }`. Dois pedidos com o mesmo `Idempotency-Key` contam como um.

Cada campo tem `id`, `name`, `key`, `type` (`text`, `number`, `amount` ou `select`), `required` e, opcionalmente, `value`, `helpText` e `options`. Os tipos completos estão em `src/types.ts`.

| Estado | Significado |
| --- | --- |
| 401, 403 | Credenciais inválidas |
| 404 | Projecto inexistente ou não publicado |
| 429 | Demasiados pedidos num minuto |
| 400, 422 | Dados recusados, com `{ fieldErrors: { campo: "mensagem" } }` |

## Como o código está organizado

Leia por esta ordem:

1. `src/types.ts`: a forma dos dados que vêm do backend.
2. `src/client.ts`: os dois pedidos HTTP e a tradução dos erros. Não usa React.
3. `src/validation.ts`: as regras dos campos.
4. `src/FlowView.tsx`: as telas. Escolher o serviço, preencher e confirmar.
5. `src/NegoAngoFlow.tsx`: junta tudo. Carrega o projecto e entrega-o às telas.

O `FlowView` está separado para o editor do `web-client` mostrar uma pré-visualização igual ao resultado final.

## Desenvolvimento

```bash
pnpm install
pnpm --filter @nego-ango/react typecheck
pnpm --filter @nego-ango/react test
pnpm --filter @nego-ango/react build
```
