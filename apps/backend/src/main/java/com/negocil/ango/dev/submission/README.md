# submission

O que os SDKs podem fazer. O contrato está no `SdkController`:

- `GET /api/public/projects/{id}` devolve os grupos, serviços e formulários publicados.
- `POST /api/public/projects/{id}/submissions` recebe um formulário preenchido.

## O que acontece numa submissão

1. A chave e a senha são verificadas.
2. Se o `Idempotency-Key` já foi usado, devolve a submissão existente. Isto evita registos duplicados quando a rede falha e o SDK repete o envio.
3. Os valores são validados outra vez. O SDK também valida, mas alguém pode chamar a API sem ele.
4. A submissão e o evento para o Kafka são gravados na mesma transacção.

O `SubmissionController` mostra as submissões ao dono do projecto.
