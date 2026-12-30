# sdk

O que os SDKs podem fazer. O contrato está no `SdkController`:

- `GET /api/public/projects/{id}` devolve os grupos, serviços e formulários publicados.
- `POST /api/public/projects/{id}/submissions` recebe um formulário preenchido.

## O que acontece numa submissão

1. A chave e a senha são verificadas.
2. Se o `Idempotency-Key` já foi usado, devolve a submissão existente. Isto evita registos duplicados quando a rede falha e o SDK repete o envio.
3. O projecto tem de estar aprovado, e o serviço também, para o dono do projecto. Se não estiver, a resposta é 409.
4. Os valores são validados outra vez. O SDK também valida, mas alguém pode chamar a API sem ele.
5. A submissão e o evento para o Kafka são gravados na mesma transacção.

O `SubmissionController`, em `client/submission`, mostra as submissões ao dono do projecto.

## Modo de teste

`SdkProject` junta `testMode` a cada serviço. O valor é calculado em cada pedido, a partir do `projectId`, por isso uma aprovação chega aos SDKs sem publicar outra vez.

O SDK desactiva o botão, mas quem garante a regra é o passo 3, que não depende dele. As regras estão no [`publisher`](../../common/publisher/README.md).
