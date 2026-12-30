# nego_ango_flutter

SDK Flutter da plataforma Nego Ango Dev. Com o identificador do projecto, a chave da API e a senha, abre os serviços do projecto num bottom sheet dentro da sua aplicação.

## Utilização

```dart
import 'package:nego_ango_flutter/nego_ango_flutter.dart';

final submission = await showNegoAngoFlow(
  context,
  projectId: '...',
  apiKey: '...',
  apiPassword: '...',
);

if (submission != null) {
  print('Submetido: ${submission.submissionId}');
}
```

O bottom sheet mostra primeiro os serviços, separados por grupo. Ao tocar num serviço, abre o formulário. Um campo que depende de outro só se pode preencher depois dele, e as listas `switch` (`FieldType.dependentSelect`) mudam com a escolha feita. A função termina quando a pessoa fecha, e devolve `null` se nada foi enviado.

Requer Flutter 3.47 ou superior. No Android, a versão de produção precisa da permissão `android.permission.INTERNET` no `AndroidManifest.xml`.

## Opções

| Parâmetro | Obrigatório | Descrição |
| --- | --- | --- |
| `projectId`, `apiKey`, `apiPassword` | Sim | Estão no botão SDKs do editor, no `web-client` |
| `baseUrl` | Não | Endereço do backend. Por omissão, o escolhido no projecto. Veja [Backend](#backend) |
| `metadata` | Não | Dados seus, devolvidos no webhook com a submissão |
| `theme`, `darkTheme` | Não | `ThemeData` dos modos claro e escuro. Veja [Aparência](#aparência) |
| `themeMode` | Não | `ThemeMode.light` por omissão |
| `onSubmitted`, `onError` | Não | Chamados logo que acontece, com o bottom sheet ainda aberto |

Para pôr as telas numa página sua, use o widget `NegoAngoFlow`. Para uma interface própria, use só o `NegoAngoClient`.

## Backend

Sem `baseUrl`, o SDK pergunta primeiro à plataforma que backend usa o projecto, e faz os pedidos seguintes a esse endereço. Escolhe-se no botão SDKs do editor. Com `baseUrl`, vale sempre o do código, o que serve para experimentar com um backend local. O endereço da plataforma está em `lib/src/client/base_url.dart`.

## Aparência

As telas são claras por omissão. O tema é um `ThemeData` normal, e `theme`, `darkTheme` e `themeMode` funcionam como os do `MaterialApp`.

```dart
final claro = NegoAngoTheme.from(
  NegoAngoTheme.lightColors.copyWith(primary: const Color(0xFF0F766E)),
);

showNegoAngoFlow(
  context,
  theme: claro,
  darkTheme: NegoAngoTheme.dark,
  themeMode: ThemeMode.system,
  // ...
);
```

- **Cores:** `NegoAngoTheme.from` cria o tema a partir de um `ColorScheme`. Parta de `lightColors` ou `darkColors`.
- **Componentes:** use `NegoAngoTheme.light.copyWith(...)`.
- **Tema da sua aplicação:** passe `Theme.of(context)`.

| No `ThemeData` | O que muda |
| --- | --- |
| `appBarTheme` | Cabeçalho do bottom sheet |
| `cardTheme` | Serviços e opções |
| `filledButtonTheme`, `outlinedButtonTheme` | Botão “Enviar” e botões secundários |
| `inputDecorationTheme` | Campos dos formulários e a pesquisa |
| `textTheme` | `titleLarge` nos títulos, `titleMedium` nos grupos, `titleSmall` no nome dos campos |

O `ThemeData` é o do pacote `material_ui`, que substitui o `flutter/material.dart`. Os dois tipos não se misturam. Instale-o com `flutter pub add material_ui` e, se a aplicação ainda usa o antigo, importe-o com `as mui`.

O cabeçalho mostra sempre o logótipo e o nome da plataforma, **Ovikele**, por baixo do nome do projecto. A cor do texto é a do `appBarTheme`. O nome do pacote e das classes continua o mesmo.

## Modo de teste

Um serviço fica em modo de teste até a plataforma aprovar o contrato do dono do projecto com a empresa que o presta. A pessoa vê o formulário, mas o botão de concluir está desactivado.

O SDK só activa o botão quando o backend responde `testMode: false` para esse `projectId`. Se o valor faltar, o botão fica desactivado. O backend volta a verificar em cada submissão, e a recusa chega como erro com o código `testMode`.

Com um `baseUrl` seu, quem responde é o seu backend, e a verificação passa a ser responsabilidade dele.

## Segurança

É possível extrair a chave e a senha de uma aplicação publicada. Por isso, `apiPassword` é uma senha gerada para o projecto, **nunca a senha da sua conta**. Só permite ler os serviços publicados e submeter formulários.

Uma submissão indica que a plataforma recebeu o formulário, não que o pagamento foi feito. Confirme-o no seu servidor, através do webhook.

## Como o código está organizado

Cada ficheiro tem no máximo 100 linhas e trata de uma só coisa. Leia por esta ordem, em `lib/src/`:

1. `models/`: a forma dos dados que vêm do backend.
2. `client/`: os dois pedidos HTTP e a tradução dos erros.
3. `dependence.dart` e `validation.dart`: que campos já se podem preencher, com que opções, e as regras de cada valor. O `search.dart` filtra os serviços pela pesquisa.
4. `theme/`: o `ThemeData` claro e o escuro, com as cores, os botões e os campos em ficheiros separados.
5. `widgets/`: as peças visuais, como os cartões (nos serviços, logótipo em cima e nome por baixo, numa só linha), o cabeçalho, a marca (`brand.dart`) e as mensagens.
6. `form/`: o formulário. O `form_screen_state.dart` guarda o que está preenchido e faz o envio.
7. `screens/`: a pesquisa e os serviços por grupo, e o `flow_content.dart`, que decide que tela aparece.
8. `flow/`: o `flow_state.dart` carrega o projecto e o `show_flow.dart` abre o bottom sheet.

O contrato com o backend está no [README do SDK React](https://github.com/negocil-nego/nego-ango-dev/blob/main/libs/react_sdk/README.md#contrato-com-o-backend).

## Desenvolvimento

```bash
flutter pub get
flutter analyze
flutter test
```

A pasta [`example`](example/README.md) tem uma aplicação de exemplo.

Para publicar uma versão no pub.dev, siga o [PUBLICAR.md](PUBLICAR.md).
