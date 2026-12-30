# client

O backend da aplicação dos clientes (`web-client`) e dos SDKs.

| Pasta | O que faz | Rotas |
| --- | --- | --- |
| `auth` | Entrada com o Firebase ([explicação](../common/auth/README.md)) | `/api/auth/firebase` |
| `catalog` | Ver o catálogo e criar serviços próprios | `/api/client/catalog`, `/api/client/services` |
| `config` | Limite de pedidos por minuto nas rotas dos documentos | |
| `document` | Enviar documentos e apagar os que ninguém usa | `/api/client/documents` |
| [`project`](project/README.md) | Projectos, fluxo, publicação e credenciais | `/api/client/projects` |
| `publisher` | Enviar os dados de quem publica e os contratos | `/api/client/profile`, `/api/client/contracts` |
| [`sdk`](sdk/README.md) | O que os SDKs chamam | `/api/public/projects` |
| [`submission`](submission/README.md) | Ver, procurar e contar os pedidos recebidos num projecto | `/api/client/projects/{id}/submissions` |

As rotas dos SDKs estão aqui porque servem as aplicações dos clientes. O administrador não as usa.

O `client` só usa código de `client` e de [`common`](../common/README.md). Nunca importa nada de `admin`.

## Apagar esta pasta

Apague as duas, porque os testes do cliente deixam de compilar sem o código:

1. `src/main/java/com/negocil/ango/dev/client`
2. `src/test/java/com/negocil/ango/dev/client`

Fica só o backend do admin. Deixam de responder todas as rotas da tabela acima, por isso o `web-client` e os SDKs precisam de outro backend que as tenha.
