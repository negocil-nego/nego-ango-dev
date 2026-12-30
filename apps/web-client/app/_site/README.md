# Partes comuns do site e do painel

O que a página inicial, a documentação e o painel partilham: letra, cores e modo escuro. O painel não usa a barra do site, e muda de modo no menu da conta, `app/(painel)/_panel/AccountMenu.tsx`.

| Ficheiro | Papel |
| --- | --- |
| `SiteShell.tsx` | Junta a barra de topo às páginas públicas |
| `SiteHeader.tsx` | A barra de topo |
| `styles/colors.css` | As cores dos dois modos |
| `styles/pages.css`, `board.css` e `auth.css` | O estilo das páginas, do editor em miniatura e da janela de entrada |
| `ThemeToggle.tsx` | O botão que troca de modo |
| `ThemeRoot.tsx` | O elemento `.site`, com a letra e as cores. Aplica o modo guardado antes de a página aparecer |
| `theme.ts` | Lê e guarda a escolha da pessoa |
| `Code.tsx` | Realce dos exemplos de código |

## Como funciona o modo escuro

1. O site é claro por omissão. As cores são variáveis CSS em `.site`.
2. O botão chama `setDark`, e o `ThemeRoot` põe `data-theme="dark"` no elemento `.site`. O `colors.css` tem outros valores para essas variáveis quando o atributo existe, por isso os componentes não mudam.
3. A escolha fica no `localStorage`. Ao abrir a página, um pequeno script no `ThemeRoot` lê-a antes de o browser desenhar, para não aparecer primeiro em claro.

A classe `site-dark` deixa um bloco escuro nos dois modos. É usada nos exemplos de código e no desenho da janela de entrada.

## No painel

O `app/(painel)/layout.tsx` envolve tudo com o `ThemeRoot` e a classe `site-panel`. No modo claro, essa classe troca dois valores: a página fica azul muito claro, e as barras e os cartões ficam brancos. A escolha do modo é a mesma do site.

## Mudar as cores

São as do Agenda Angola: amarelo `#f5c400`, preto e azul muito claro. Altere as variáveis no `styles/colors.css`, primeiro as do modo claro e depois as do escuro. Têm os nomes das do `web-core`, por isso os botões e campos partilhados acompanham.

`--accent` é o amarelo dos botões. `--link` é o das ligações, mais escuro no modo claro para se ler sobre branco.
