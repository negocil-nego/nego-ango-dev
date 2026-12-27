# Workflows dos SDKs

Estes ficheiros correm no GitHub Actions. Testam os três SDKs e publicam cada um quando faz push para o branch dele.

| Ficheiro | Quando corre | O que faz |
| --- | --- | --- |
| [`sdks-ci.yml`](sdks-ci.yml) | `libs` muda no `main` ou num pull request | Testa os três SDKs, sem publicar |
| [`publicar-react.yml`](publicar-react.yml) | Push para `deploy/lib-react` | Testa e publica `@nego-ango/react` no npm |
| [`publicar-react-native.yml`](publicar-react-native.yml) | Push para `deploy/lib-react-native` | Testa e publica `@nego-ango/react-native` no npm |
| [`publicar-flutter.yml`](publicar-flutter.yml) | Push para `deploy/lib-flutter` | Testa o SDK Flutter, cria a tag e inicia o seguinte |
| [`flutter-pubdev.yml`](flutter-pubdev.yml) | Iniciado pelo anterior | Publica `nego_ango_flutter` no pub.dev |

Para estudar, comece pelo `sdks-ci.yml`, siga para o `publicar-react.yml` e deixe os dois do Flutter para o fim.

## Como ler um workflow

- `on`: o que o inicia, como um push para um branch.
- `permissions`: o que pode fazer. `id-token: write` deixa-o provar a sua identidade ao npm e ao pub.dev, por isso não há senhas nem tokens guardados.
- `concurrency`: impede duas publicações do mesmo SDK ao mesmo tempo.
- `defaults.run.working-directory`: a pasta onde os comandos correm.
- `steps`: os passos, por ordem. Se um falhar, os seguintes não correm e nada é publicado.

## Porque é que o Flutter tem dois ficheiros

O pub.dev recusa publicações vindas de um branch: só aceita execuções associadas a uma tag. O `publicar-flutter.yml` testa e cria a tag, por exemplo `nego_ango_flutter-v0.1.1`. Uma tag criada por um workflow não inicia outros, por isso ele inicia o `flutter-pubdev.yml` de forma explícita, sobre essa tag.

## Autorizar, uma só vez

**pub.dev.** Em https://pub.dev/packages/nego_ango_flutter/admin, na secção **Automated publishing**:

| Opção | Valor |
| --- | --- |
| Enable publishing from GitHub Actions | activar |
| Repository | `negocil-nego/nego-ango-dev` |
| Tag pattern | `nego_ango_flutter-v{{version}}` |
| Enable publishing from `push` events | desactivar |
| Enable publishing from `workflow_dispatch` events | activar |

**npm.** Na página de cada pacote, em **Settings**, **Trusted publishing**, escolha **GitHub Actions**. Faça-o no dia em que for publicar: a autorização expira se não houver uma publicação com sucesso em 2 dias.

| Campo | Valor |
| --- | --- |
| Organization or user | `negocil-nego` |
| Repository | `nego-ango-dev` |
| Workflow filename | `publicar-react.yml` ou `publicar-react-native.yml` |
| Environment name | vazio |
| Allowed actions | marcar `npm publish` |

Se mudar o nome de um destes ficheiros, tem de criar a autorização outra vez.

## Publicar

Suba a versão, faça o commit no `main` e envie o `main` para o branch do SDK. Os comandos estão no guia de cada um: [React](../../libs/react_sdk/PUBLICAR.md#versões-seguintes), [React Native](../../libs/react_native_sdk/PUBLICAR.md#versões-seguintes) e [Flutter](../../libs/flutter_sdk/PUBLICAR.md#versões-seguintes).

Acompanhe em https://github.com/negocil-nego/nego-ango-dev/actions.

## Se algo falhar

| O que acontece | O que fazer |
| --- | --- |
| A versão já está no npm ou no pub.dev | Suba a versão e repita |
| Os testes falham | Nada foi publicado. Corrija no `main` e repita com a mesma versão |
| `ENEEDAUTH` no npm | Confirme os campos da autorização, maiúsculas incluídas. Se expirou, apague-a e crie outra |
| A tag foi criada, mas o envio para o pub.dev falhou | Corrija a autorização e use **Re-run jobs** em "Enviar SDK Flutter para o pub.dev" |
