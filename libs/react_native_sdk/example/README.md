# Exemplo React Native

Uma aplicação com um botão que abre o SDK.

1. Arranque o backend e, no `web-client`, publique um projecto e gere uma credencial.
2. Copie os valores para `src/credentials.ts`. No emulador Android, use `http://10.0.2.2:8080` como endereço do backend.
3. Em `libs/react_native_sdk`:

```bash
yarn
yarn example android
yarn example ios
yarn example web     # mais rápido, para ver só o aspecto
```

Não faça commit do `credentials.ts` com valores verdadeiros.

O código do exemplo está em `src/App.tsx`. As alterações ao SDK aparecem logo aqui, sem compilar de novo.
