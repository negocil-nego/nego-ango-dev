# Partes comuns do site

O que a página inicial e a documentação partilham: barra de topo, cores e modo escuro. O painel não usa nada daqui.

| Ficheiro | Papel |
| --- | --- |
| `SiteShell.tsx` | Envolve as páginas com a letra, as cores e a barra de topo |
| `SiteHeader.tsx` | A barra de topo |
| `site.css` | As cores dos dois modos |
| `ThemeToggle.tsx` | O botão que troca de modo |
| `ThemeRoot.tsx` | O elemento `.site`. Aplica o modo guardado antes de a página aparecer |
| `theme.ts` | Lê e guarda a escolha da pessoa |
| `Code.tsx` | Realce dos exemplos de código |

## Como funciona o modo escuro

1. O site é claro por omissão. As cores são variáveis CSS em `.site`.
2. O botão chama `setDark`, e o `ThemeRoot` põe `data-theme="dark"` no elemento `.site`. O `site.css` tem outros valores para essas variáveis quando o atributo existe, por isso os componentes não mudam.
3. A escolha fica no `localStorage`. Ao abrir a página, um pequeno script no `ThemeRoot` lê-a antes de o browser desenhar, para não aparecer primeiro em claro.

A classe `site-dark` deixa um bloco escuro nos dois modos. É usada nos exemplos de código e no desenho da janela de entrada.

## Mudar as cores

São as do Agenda Angola: amarelo `#f5c400`, preto e azul muito claro. Altere as variáveis no início do `site.css`, primeiro as do modo claro e depois as do escuro. Têm os nomes das do `web-core`, por isso os botões e campos partilhados acompanham.

`--accent` é o amarelo dos botões. `--link` é o das ligações, mais escuro no modo claro para se ler sobre branco.
