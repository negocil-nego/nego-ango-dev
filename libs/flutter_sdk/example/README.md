# Exemplo Flutter

Uma aplicação com um botão que abre o SDK.

1. Arranque o backend e, no `web-client`, publique um projecto e gere uma credencial.
2. Passe os valores ao arrancar:

```bash
flutter run \
  --dart-define=PROJECT_ID=... \
  --dart-define=API_KEY=... \
  --dart-define=API_PASSWORD=...
```

No emulador Android, junte `--dart-define=BASE_URL=http://10.0.2.2:8080`, porque lá `localhost` é o próprio emulador. Num telemóvel verdadeiro, use o IP do seu computador.

O código está todo em `lib/main.dart`.
