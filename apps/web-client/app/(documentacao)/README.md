# Documentação

Uma página por SDK: `/react`, `/react-native` e `/flutter`. Abrem com e sem sessão, porque o `proxy.ts` as deixa de fora.

## Ordem de estudo

1. `layout.tsx`: a coluna da esquerda e o espaço do texto.
2. `flutter/page.tsx`: uma página completa. As outras duas têm as mesmas secções.
3. `flutter/samples.ts`: o código mostrado nessa página.
4. `_docs/parts.tsx`: título, secção, passo, nota e tabela.

| Ficheiro em `_docs/` | Papel |
| --- | --- |
| `DocNav.tsx` | Coluna da esquerda e separadores dos SDKs |
| `DocCode.tsx` | Bloco de código com o botão de copiar |
| `parts.tsx` | Peças de texto |
| `shared.tsx` | O que é igual nos três: credenciais, webhook, cores e segurança |
| `imagens/` | Capturas dos SDKs nos temas claro e escuro |

## A parte do tema

As três páginas explicam a mesma lógica, que começou no `ThemeData` do Flutter:

| | Flutter | React Native e React |
| --- | --- | --- |
| Escolher o modo | `themeMode: ThemeMode.system` | `themeMode="system"` |
| Mudar as cores | `NegoAngoTheme.from(lightColors.copyWith(...))` | `createTheme({ colors })` |
| Mudar os componentes | `NegoAngoTheme.light.copyWith(...)` | `createTheme({ components })` |

## Mudar

- **Quando um SDK mudar:** actualize o `samples.ts` e a tabela de opções da página dele, e o README do SDK.
- **Quando o SDK React Native for publicado no npm:** retire a nota “ainda não está publicado” da página dele. O Flutter já está no [pub.dev](https://pub.dev/packages/nego_ango_flutter) e o React no [npm](https://www.npmjs.com/package/@nego-ango/react).
- **Nova secção:** acrescente uma `Section` com um `id` e junte-o à lista `sections` do `DocNav.tsx`.
- **Novo SDK:** crie a pasta com `page.tsx`, junte o ícone ao `_site/TechIcon.tsx` e o SDK à lista `sdks` do `DocNav.tsx`, ao `Technologies.tsx` da página inicial e ao `matcher` do `proxy.ts`.
