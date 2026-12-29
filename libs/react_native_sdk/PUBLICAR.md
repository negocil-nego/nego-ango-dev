# Publicar o SDK React Native no npm

Execute os comandos no PowerShell, por esta ordem, a começar na raiz do repositório (a pasta que contém `libs`). Se um falhar, pare e veja [Se algo falhar](#se-algo-falhar).

Um número de versão publicado **nunca mais pode ser usado**, mesmo que apague a versão. Para corrigir algo, publica-se uma versão nova.

## Primeira publicação (0.1.0)

**1. Preparar a conta npm.** É a mesma do SDK React. Se ainda não a preparou, siga o [passo 1 desse guia](../react_sdk/PUBLICAR.md#primeira-publicação-010). Para confirmar que tem sessão:

```powershell
npm whoami
```

**2. Guardar no GitHub.**

```powershell
git add libs/react_native_sdk
git commit -m "release: @nego-ango/react-native 0.1.0"
git push
```

**3. Instalar as dependências.**

```powershell
cd libs/react_native_sdk
node .yarn/releases/yarn-4.18.1.cjs install
```

**4. Simular.** Corre os testes, compila e mostra os ficheiros do pacote. Não envia nada. Tem de acabar em `+ @nego-ango/react-native@0.1.0`.

```powershell
npm publish --dry-run
```

**5. Publicar.** O npm pede para confirmar a identidade no navegador.

```powershell
npm publish
```

**6. Confirmar.** Abra https://www.npmjs.com/package/@nego-ango/react-native. Pode demorar alguns minutos a aparecer.

## Versões seguintes

**1. Subir a versão.** Na raiz do repositório, entre na pasta do SDK e escolha um dos comandos:

```powershell
cd libs/react_native_sdk
```

| O que mudou | Comando | Exemplo |
| --- | --- | --- |
| Uma correcção | `npm version patch --no-git-tag-version` | 0.1.0 → 0.1.1 |
| Uma função nova, ou algo que obriga a mudar o código de quem usa | `npm version minor --no-git-tag-version` | 0.1.0 → 0.2.0 |
| A primeira versão estável | `npm version major --no-git-tag-version` | 0.1.0 → 1.0.0 |

A partir da 1.0.0, o que obriga a mudar o código de quem usa pede `major`.

**2. Guardar e publicar.** O último comando envia o `main` para o branch `deploy/lib-react-native`, e o GitHub Actions testa e publica. Troque o número pelo da versão nova.

```powershell
cd ../..
git add libs/react_native_sdk
git commit -m "release: @nego-ango/react-native 0.1.1"
git push origin main
git push origin main:deploy/lib-react-native
```

**3. Confirmar.** Acompanhe em https://github.com/negocil-nego/nego-ango-dev/actions.

Na primeira vez, é preciso [autorizar o repositório](../../.github/workflows/README.md#autorizar-uma-só-vez). Para publicar à mão, sem o GitHub Actions, repita os passos 2 a 6 da primeira publicação.

## Se algo falhar

| O que acontece | O que fazer |
| --- | --- |
| `ENEEDAUTH` ou `need auth` | `npm login` |
| `E404` ou `Scope not found` ao publicar | A organização `nego-ango` não existe, ou a sua conta não pertence a ela. Confirme a conta com `npm whoami` |
| `E403` a pedir autenticação de dois factores | Active-a em **Account**, no site do npm, e repita |
| `You cannot publish over the previously published versions` | Suba a versão e recomece |
| `yarn: command not found` | Este pacote traz o seu próprio Yarn: use `node .yarn/releases/yarn-4.18.1.cjs` em vez de `yarn` |
| Publicou uma versão com erro | Publique uma correcção e avise quem usa a antiga: `npm deprecate "@nego-ango/react-native@0.1.0" "Use a 0.1.1"`. Nas primeiras 72 horas também a pode [retirar](https://docs.npmjs.com/policies/unpublish) |
