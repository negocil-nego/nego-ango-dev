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
| `theme` | Não | Cores, com `NegoAngoTheme(header: ..., accent: ...)` |
| `onSubmitted`, `onError` | Não | Chamados logo que acontece, com o bottom sheet ainda aberto |

Para pôr as telas numa página sua, use o widget `NegoAngoFlow`. Para uma interface própria, use só o `NegoAngoClient`.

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
7. `widgets.dart` e `theme.dart`: cartões, cabeçalho, mensagens e cores.

O contrato com o backend está no [README do SDK React](../react_sdk/README.md#contrato-com-o-backend).

## Desenvolvimento

```bash
flutter pub get
flutter analyze
flutter test
```

A pasta [`example`](example/README.md) tem uma aplicação de exemplo.
