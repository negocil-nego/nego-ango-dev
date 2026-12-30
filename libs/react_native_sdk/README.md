# @nego-ango/react-native

SDK React Native da plataforma Nego Ango Dev. Com o identificador do projecto, a chave da API e a senha, abre os serviços do projecto num bottom sheet dentro da sua aplicação.

É só TypeScript, sem código nativo. Por isso, instalar ou actualizar não obriga a compilar de novo as partes Android e iOS.

## Instalação

```bash
npm install @nego-ango/react-native
```

## Utilização

```tsx
import { useState } from 'react';
import { Button } from 'react-native';
import { NegoAngoSheet } from '@nego-ango/react-native';

export function Pagamento() {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button title="Pagar um serviço" onPress={() => setVisible(true)} />
      <NegoAngoSheet
        visible={visible}
        onClose={() => setVisible(false)}
        projectId="..."
        apiKey="..."
        apiPassword="..."
        onSubmitted={({ submissionId }) => console.log(submissionId)}
      />
    </>
  );
}
```

O bottom sheet mostra primeiro os serviços, separados por grupo. Ao tocar num serviço, abre o formulário. Um campo que depende de outro só se pode preencher depois dele, e as listas `switch` mudam com a escolha feita ([detalhes](../react_sdk/README.md#campos-dependentes)). Fecha-se com o ✕, tocando fora ou arrastando o cabeçalho para baixo.

Requer React 19 ou superior.

## Propriedades

| Propriedade | Obrigatória | Descrição |
| --- | --- | --- |
| `visible`, `onClose` | Sim | Abrir e fechar |
| `projectId`, `apiKey`, `apiPassword` | Sim | Estão no botão SDKs do editor, no `web-client` |
| `baseUrl` | Não | Endereço do backend. Por omissão, o escolhido no projecto. Veja [Backend](#backend) |
| `metadata` | Não | Dados seus, devolvidos no webhook com a submissão |
| `theme`, `darkTheme` | Não | Temas dos modos claro e escuro. Veja [Aparência](#aparência) |
| `themeMode` | Não | `light` por omissão, `dark` ou `system` |
| `onLoaded`, `onSubmitted`, `onError` | Não | Eventos do fluxo |

Para uma interface própria, use `createClient` e chame `getProject` e `submit`.

## Backend

Sem `baseUrl`, o SDK pergunta primeiro à plataforma que backend usa o projecto, e faz os pedidos seguintes a esse endereço. Escolhe-se no botão SDKs do editor. Com `baseUrl`, vale sempre o do código, o que serve para experimentar com um backend local. O endereço da plataforma está em `src/client/base-url.ts`.

## Aparência

As telas são claras por omissão. A lógica é a do `ThemeData` do Flutter: um só objecto com as cores e os estilos dos componentes, criado com `createTheme`.

```tsx
import { createTheme, NegoAngoSheet } from '@nego-ango/react-native';

const claro = createTheme({
  colors: { primary: '#0F766E', onPrimary: '#FFFFFF', secondary: '#0F766E' },
  components: { filledButton: { container: { borderRadius: 27 } } },
});

const escuro = createTheme({
  brightness: 'dark',
  colors: { primary: '#2DD4BF', secondary: '#2DD4BF' },
});

<NegoAngoSheet theme={claro} darkTheme={escuro} themeMode="system" {...props} />;
```

`createTheme` parte do tema claro, ou do escuro com `brightness: 'dark'`, e troca só o que indicar. As cores são as do SDK React, mais `inverseSurface` e `onInverseSurface`, para o cabeçalho.

| Em `components` | O que muda |
| --- | --- |
| `appBar` | Cabeçalho do bottom sheet |
| `card` | Serviços e opções |
| `filledButton`, `outlinedButton` | Botão “Enviar” e botões secundários, com `container` e `text` |
| `input` | Campos dos formulários e a pesquisa |
| `title` | Título de cada tela |

Os temas do SDK são `lightTheme` e `darkTheme`.

O cabeçalho mostra sempre o logótipo e o nome da plataforma, **Ovikele**, por baixo do nome do projecto. A cor do texto é a `onInverseSurface`. O nome do pacote e dos componentes continua o mesmo.

## Modo de teste

Um serviço fica em modo de teste até a plataforma aprovar o contrato do dono do projecto com a empresa que o presta. A pessoa vê o formulário, mas o botão de concluir está desactivado.

O SDK só activa o botão quando o backend responde `testMode: false` para esse `projectId`. Se o valor faltar, o botão fica desactivado. O backend volta a verificar em cada submissão, e a recusa chega como erro com o código `test_mode`.

Com um `baseUrl` seu, quem responde é o seu backend, e a verificação passa a ser responsabilidade dele.

## Segurança

É possível extrair a chave e a senha de uma aplicação publicada. Por isso, `apiPassword` é uma senha gerada para o projecto, **nunca a senha da sua conta**. Só permite ler os serviços publicados e submeter formulários.

`onSubmitted` indica que a plataforma recebeu o formulário, não que o pagamento foi feito. Confirme-o no seu servidor, através do webhook.

## Como o código está organizado

Cada ficheiro tem no máximo 100 linhas e trata de uma só coisa. Leia por esta ordem, em `src/`:

1. `types.ts`, `client/`, `dependence.ts` e `validation.ts`: dados, pedidos HTTP, campos dependentes e regras dos campos. E `search.ts`, que filtra os serviços pela pesquisa. São iguais aos do [SDK React](../react_sdk/README.md); se mudar um, mude o outro.
2. `theme/`: as cores e a escolha entre claro e escuro.
3. `components/`: as peças visuais, como a marca (`Brand.tsx`), os cartões, o cartão de um serviço (`ServiceCard.tsx`: logótipo em cima e nome por baixo, numa só linha), um campo, as mensagens e o painel que sobe.
4. `hooks/`: o que tem estado. `useProject` carrega o projecto, `useFormSubmission` trata do envio e `useSheetAnimation` da animação e do gesto de arrastar.
5. `screens/`: a pesquisa e os serviços por grupo, o formulário, e o `FlowContent.tsx`, que decide que tela aparece.
6. `Flow.tsx`: guarda o passo em que a pessoa está.
7. `NegoAngoSheet.tsx`: junta tudo no bottom sheet.

## Desenvolvimento

Este pacote usa o Yarn, separado do pnpm do resto do repositório.

```bash
yarn
yarn typecheck
yarn lint
yarn test
```

A pasta [`example`](example/README.md) tem uma aplicação de exemplo.
