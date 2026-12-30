# common

O código que o `admin` e o `client` partilham. **Não importa nada de nenhum dos dois.**

| Pasta | O que tem |
| --- | --- |
| `Application.java` | Arranca o backend |
| [`core`](core/README.md) | Erros, segredos, limites de pedidos e a base das tabelas |
| [`config`](config/README.md) | Segurança e propriedades |
| [`auth`](auth/README.md) | Contas, sessão e entrada com senha |
| [`catalog`](catalog/README.md) | Grupos, serviços, formulários e as suas regras |
| [`document`](document/README.md) | Ficheiros enviados e os links curtos |
| `project` | O projecto e o fluxo publicado, tal como estão na base de dados |
| [`publisher`](publisher/README.md) | Contratos e dados de quem publica |
| `submission` | O pedido recebido de um SDK, tal como está na base de dados |
| [`webhook`](webhook/README.md) | Kafka e entrega ao sistema do cliente |

## O que deve ficar aqui

Uma classe só passa para `common` quando os dois lados precisam dela. O caso mais frequente são as tabelas: o cliente envia um contrato e o administrador aprova-o, por isso os dois usam o `ServiceContract`. As regras de cada lado ficam em `admin` ou em `client`.

O `project` e o `submission` estão aqui porque o administrador vê as entregas de webhooks, e cada entrega aponta para um pedido e para o seu projecto.

## Porque é que o `Application` indica a pasta

O Spring procura o código a partir da pasta onde está o `Application`, que aqui seria só `common`. A constante `ROOT` manda-o procurar em `com.negocil.ango.dev`, para também encontrar o `admin` e o `client`.
