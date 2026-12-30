# core

Peças usadas por todas as outras pastas.

- **`BaseEntity`**: todas as tabelas têm um `id` numérico, usado só cá dentro, e um `uuid`, que é o que sai para fora. Assim ninguém adivinha quantos registos existem.
- **`ApiException`**: erro previsto, com a mensagem a mostrar. Lança-se em qualquer regra, por exemplo `throw ApiException.conflict("...")`.
- **`ApiExceptionHandler`**: transforma os erros em respostas JSON. O texto vai em `detail` e os erros de cada campo em `fieldErrors`.
- **`Tokens`**: cria chaves aleatórias e guarda-as como resumo SHA-256. Quem ler a base de dados não consegue usá-las.
  O `shortCode` cria os códigos dos links curtos, que ficam guardados tal como são.
- **`RateLimiter`**: limita os pedidos por minuto, para travar tentativas repetidas.
- **`PageResponse`**: formato das listas com páginas.
