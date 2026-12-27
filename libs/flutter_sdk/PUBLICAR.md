# Publicar o SDK Flutter no pub.dev

Execute os comandos no Terminal, por esta ordem. Se um falhar, pare e veja [Se algo falhar](#se-algo-falhar).

Uma versão publicada **não se pode apagar nem substituir**. Para corrigir algo, publica-se uma versão nova.

## Primeira publicação (0.1.0)

**1. Entrar na conta Google.** O comando mostra um endereço. Abra-o no Chrome, escolha a conta que vai ser dona do pacote e clique em **Permitir**. Só é preciso uma vez.

```bash
dart pub login
```

**2. Guardar no GitHub.**

```bash
cd ~/Documents/projectos/nego-ango-dev
git add libs/flutter_sdk
git commit -m "release: nego_ango_flutter 0.1.0"
git push
```

**3. Verificar.** Os testes têm de passar.

```bash
cd ~/Documents/projectos/nego-ango-dev/libs/flutter_sdk
flutter pub get
flutter analyze
flutter test
```

**4. Simular.** Não envia nada. Tem de aparecer `Package has 0 warnings`.

```bash
flutter pub publish --dry-run
```

**5. Publicar.** Confira a versão e responda `y`.

```bash
flutter pub publish
```

**6. Confirmar.** Abra https://pub.dev/packages/nego_ango_flutter. Pode demorar alguns minutos a aparecer.

## Versões seguintes

**1. Subir a versão.** Escolha um dos comandos:

```bash
cd ~/Documents/projectos/nego-ango-dev/libs/flutter_sdk
dart pub bump patch
```

| O que mudou | Comando | Exemplo |
| --- | --- | --- |
| Uma correcção | `dart pub bump patch` | 0.1.0 → 0.1.1 |
| Uma função nova, ou algo que obriga a mudar o código de quem usa | `dart pub bump minor` | 0.1.0 → 0.2.0 |
| A primeira versão estável | `dart pub bump major` | 0.1.0 → 1.0.0 |

A partir da 1.0.0, o que obriga a mudar o código de quem usa pede `major`.

**2. Escrever o que mudou** no topo do [`CHANGELOG.md`](CHANGELOG.md):

```markdown
## 0.1.1

- O que mudou.
```

**3. Guardar e publicar.** O último comando envia o `main` para o branch `deploy/lib-flutter`, e o GitHub Actions testa e publica. Troque o número pelo da versão nova.

```bash
cd ~/Documents/projectos/nego-ango-dev
git add libs/flutter_sdk
git commit -m "release: nego_ango_flutter 0.1.1"
git push origin main
git push origin main:deploy/lib-flutter
```

**4. Confirmar.** Acompanhe em https://github.com/negocil-nego/nego-ango-dev/actions.

Na primeira vez, é preciso [autorizar o repositório](../../.github/workflows/README.md#autorizar-uma-só-vez). Para publicar à mão, sem o GitHub Actions, repita os passos 2 a 6 da primeira publicação.

## Se algo falhar

| O que acontece | O que fazer |
| --- | --- |
| A simulação avisa que há ficheiros modificados | Faça o commit e repita a simulação |
| A versão já existe no pub.dev | Suba a versão e recomece |
| A conta não tem autorização para publicar | `dart pub logout`, depois `dart pub login` com a conta dona do pacote |
| Publicou uma versão com erro | Publique uma correcção. Nos primeiros 7 dias também pode [retirar a versão](https://dart.dev/tools/pub/publishing#retract) |
