# @nego-ango/react

SDK React da plataforma Nego Ango Dev. Com o identificador do projecto, a chave da API e a senha, vai buscar os serviços do projecto ao backend e apresenta os formulários dentro da sua aplicação.

## Instalação

```bash
npm install @nego-ango/react
```

## Utilização

```tsx
import { NegoAngoFlow } from "@nego-ango/react";

export function Pagamento() {
  return (
    <NegoAngoFlow
      projectId="..."
      apiKey="..."
      apiPassword="..."
      onSubmitted={({ submissionId }) => console.log("Submetido:", submissionId)}
      onError={({ code, message }) => console.error(code, message)}
    />
  );
}
```

Requer React 18 ou superior. No Next.js, o componente que define os callbacks tem de ser `"use client"`.

## Modo de teste

Um serviço fica em modo de teste até a plataforma aprovar o contrato do dono do projecto com a empresa que o presta. A pessoa vê o formulário, mas o botão de concluir está desactivado.

O SDK só activa o botão quando o backend responde `testMode: false` para esse `projectId`. Se o valor faltar, o botão fica desactivado. O backend volta a verificar em cada submissão, e a recusa chega como erro com o código `test_mode`.

Com um `baseUrl` seu, quem responde é o seu backend, e a verificação passa a ser responsabilidade dele.

## Segurança

Numa aplicação web, qualquer visitante consegue ver a chave e a senha nas ferramentas do navegador. Por isso, `apiPassword` é uma senha gerada para o projecto, **nunca a senha da sua conta**. O backend deve limitar estas credenciais a ler os serviços publicados e submeter formulários.

`onSubmitted` indica que a plataforma recebeu o formulário, não que o pagamento foi feito. Confirme-o no seu servidor, através do webhook.

## Propriedades

| Propriedade | Obrigatória | Descrição |
| --- | --- | --- |
| `projectId` | Sim | Identificador do projecto. |
| `apiKey` | Sim | Chave da API do projecto. |
| `apiPassword` | Sim | Senha gerada com a chave. |
| `baseUrl` | Não | Endereço do backend. Por omissão, o escolhido no projecto. Veja [Backend](#backend). |
| `metadata` | Não | Dados seus, devolvidos no webhook com a submissão. |
| `theme`, `darkTheme` | Não | Temas dos modos claro e escuro. Veja [Aparência](#aparência). |
| `themeMode` | Não | `light` por omissão, `dark` ou `system`. |
| `className`, `style` | Não | Aplicados ao elemento exterior. |
| `onLoaded`, `onSubmitted`, `onError` | Não | Eventos do fluxo. |

## Backend

Sem `baseUrl`, o SDK pergunta primeiro à plataforma que backend usa o projecto, e faz os pedidos seguintes a esse endereço. Escolhe-se no botão SDKs do editor, e a mudança chega às aplicações já instaladas quando voltarem a abrir o fluxo.

Com `baseUrl`, vale sempre o do código. Use-o para experimentar com um backend local. O endereço da plataforma está em `src/client/base-url.ts`.

## Aparência

As telas são claras por omissão. A lógica é a do `ThemeData` do Flutter: um só objecto com as cores e os estilos dos componentes, criado com `createTheme`.

```tsx
import { createTheme, NegoAngoFlow } from "@nego-ango/react";

const claro = createTheme({
  colors: { primary: "#0f766e", onPrimary: "#ffffff", secondary: "#0f766e" },
  components: { filledButton: { borderRadius: 999 } },
});

const escuro = createTheme({
  brightness: "dark",
  colors: { primary: "#2dd4bf", secondary: "#2dd4bf" },
});

<NegoAngoFlow theme={claro} darkTheme={escuro} themeMode="system" {...props} />;
```

`createTheme` parte do tema claro, ou do escuro com `brightness: 'dark'`, e troca só o que indicar. As cores são `primary`, `onPrimary`, `secondary`, `surface`, `surfaceContainer`, `onSurface`, `onSurfaceVariant`, `outlineVariant` e `error`.

| Em `components` | O que muda |
| --- | --- |
| `panel` | O painel onde as telas aparecem |
| `card` | Serviços e tipos de pedido |
| `filledButton`, `outlinedButton` | Botão “Enviar” e botões secundários |
| `input` | Campos dos formulários e a pesquisa |
| `title` | Título de cada tela |

Os temas do SDK são `lightTheme` e `darkTheme`.

No fundo do painel aparece sempre o logótipo e o nome da plataforma, **Ovikele**, com a cor `onSurfaceVariant`. O nome do pacote e dos componentes continua o mesmo.

Para uma interface própria, use `createClient` e chame `getProject` e `submit`.

## Contrato com o backend

Todos os pedidos levam os cabeçalhos `X-Api-Key` e `X-Api-Password`. O backend tem de aceitar pedidos CORS com estes cabeçalhos e com `Idempotency-Key`.

- `GET /api/public/projects/{projectId}/backend` devolve `{ baseUrl }`, vazio quando o projecto usa o backend da plataforma. Só é pedido quando não se indica o `baseUrl`.
- `GET /api/public/projects/{projectId}` devolve `{ id, name, groups: [{ id, name, services: [{ id, name, logo, testMode, forms: [{ id, name, fields }] }] }] }`, já pela ordem de apresentação.
- `POST /api/public/projects/{projectId}/submissions` recebe `{ serviceId, formId, values, metadata }` e devolve `{ submissionId }`. Dois pedidos com o mesmo `Idempotency-Key` contam como um.

Cada campo tem `id`, `name`, `key`, `type` (`text`, `number`, `amount`, `select` ou `switch`), `required` e, opcionalmente, `value`, `helpText` e `options`. Os tipos completos estão em `src/types.ts`.

### Campos dependentes

- `dependenceFormId` é o `id` do campo que tem de estar preenchido antes. Até lá, o campo aparece bloqueado, com a indicação do que falta.
- Um campo `switch` é uma lista cujas opções mudam com o campo de que depende: `switch: [{ optionId, options }]`. Quando essa escolha muda, as opções mudam também e a escolha anterior é limpa, se já não existir.

O SDK trata disto sozinho. Numa interface própria, com `createClient`, tem de aplicar as mesmas regras. O backend volta a verificá-las na submissão.

| Estado | Significado |
| --- | --- |
| 401, 403 | Credenciais inválidas |
| 404 | Projecto inexistente ou não publicado |
| 429 | Demasiados pedidos num minuto |
| 409 | Serviço em modo de teste |
| 400, 422 | Dados recusados, com `{ fieldErrors: { campo: "mensagem" } }` |

## Como o código está organizado

Cada ficheiro tem no máximo 100 linhas e trata de uma só coisa. Leia por esta ordem, em `src/`:

1. `types.ts`: a forma dos dados que vêm do backend.
2. `client/`: os dois pedidos HTTP e a tradução dos erros. Não usa React.
3. `dependence.ts` e `validation.ts`: que campos já se podem preencher, com que opções, e as regras de cada valor. O `search.ts` filtra os serviços pela pesquisa.
4. `theme/`: as cores, o `createTheme` e a escolha entre claro e escuro.
5. `styles/`: os estilos feitos a partir do tema, separados em moldura, botões e campos.
6. `components/`: as peças que se repetem, como o cabeçalho, um campo, o logótipo do serviço e a marca (`Brand.tsx`).
7. `hooks/`: o que tem estado. `useProject` carrega o projecto e `useFormSubmission` trata do envio.
8. `screens/`: as telas. Pesquisar e escolher o serviço, preencher e confirmar. O `Screens.tsx` decide qual aparece.
9. `FlowView.tsx`: a moldura, o tema e o passo em que a pessoa está.
10. `NegoAngoFlow.tsx`: junta tudo. Carrega o projecto e entrega-o às telas.

O `FlowView` está separado para o editor do `web-client` mostrar uma pré-visualização igual ao resultado final.

## Desenvolvimento

```bash
pnpm install
pnpm --filter @nego-ango/react typecheck
pnpm --filter @nego-ango/react test
pnpm --filter @nego-ango/react build
```
