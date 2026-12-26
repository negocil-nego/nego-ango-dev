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
  baseUrl: 'https://endereco-do-backend',
);

if (submission != null) {
  print('Submetido: ${submission.submissionId}');
}
```

O bottom sheet mostra primeiro os serviços, separados por grupo. Ao tocar num serviço, abre o formulário. A função termina quando a pessoa fecha, e devolve `null` se nada foi enviado.

Requer Flutter 3.47 ou superior. No Android, a versão de produção precisa da permissão `android.permission.INTERNET` no `AndroidManifest.xml`.

## Opções

| Parâmetro | Obrigatório | Descrição |
| --- | --- | --- |
| `projectId`, `apiKey`, `apiPassword` | Sim | Estão no separador Credenciais do projecto, no `web-client` |
| `baseUrl` | Sim | Endereço do backend |
| `metadata` | Não | Dados seus, devolvidos no webhook com a submissão |
| `theme`, `darkTheme` | Não | `ThemeData` dos modos claro e escuro. Veja [Aparência](#aparência) |
| `themeMode` | Não | `ThemeMode.light` por omissão |
| `onSubmitted`, `onError` | Não | Chamados logo que acontece, com o bottom sheet ainda aberto |

Para pôr as telas numa página sua, use o widget `NegoAngoFlow`. Para uma interface própria, use só o `NegoAngoClient`.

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
| `inputDecorationTheme` | Campos dos formulários |
| `textTheme` | `titleLarge` nos títulos, `titleMedium` nos grupos, `titleSmall` no nome dos campos |

O `ThemeData` é o do pacote `material_ui`, que substitui o `flutter/material.dart`. Os dois tipos não se misturam. Instale-o com `flutter pub add material_ui` e, se a aplicação ainda usa o antigo, importe-o com `as mui`.

## Segurança

É possível extrair a chave e a senha de uma aplicação publicada. Por isso, `apiPassword` é uma senha gerada para o projecto, **nunca a senha da sua conta**. Só permite ler os serviços publicados e submeter formulários.

Uma submissão indica que a plataforma recebeu o formulário, não que o pagamento foi feito. Confirme-o no seu servidor, através do webhook.

## Como o código está organizado

Leia por esta ordem, em `lib/src/`:

1. `models.dart`: a forma dos dados que vêm do backend.
2. `client.dart`: os dois pedidos HTTP e a tradução dos erros.
3. `validation.dart`: as regras dos campos.
4. `flow_view.dart`: carrega o projecto, mostra os serviços e decide que tela aparece.
5. `form_view.dart`: o formulário e o envio.
6. `show_flow.dart`: o bottom sheet e o gesto de arrastar para fechar.
7. `theme.dart` e `widgets.dart`: o `ThemeData` claro e o escuro, e os cartões, cabeçalho e mensagens que o usam.

O contrato com o backend está no [README do SDK React](https://github.com/negocil-nego/nego-ango-dev/blob/main/libs/react_sdk/README.md#contrato-com-o-backend).

## Desenvolvimento

```bash
flutter pub get
flutter analyze
flutter test
```

A pasta [`example`](example/README.md) tem uma aplicação de exemplo.

Para publicar uma versão no pub.dev, siga o [PUBLICAR.md](PUBLICAR.md).
