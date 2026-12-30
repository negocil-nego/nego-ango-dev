# webhook

Entrega cada submissão ao sistema do cliente, através do Kafka.

```text
submissão ─> outbox_events ─> Kafka: submissions.created ─> WebhookListener ─> sistema do cliente
              (PostgreSQL)                                        │ falhou
                                                                  ├─> submissions.created-retry-...
                                                                  └─> submissions.created-dlt (desistiu)
```

- **`WebhookOutbox`**: grava o evento na base de dados, junto com a submissão. Se o Kafka estiver em baixo, nada se perde.
- **`OutboxPublisher`**: a cada segundo, passa os eventos para o Kafka e apaga-os depois de confirmados.
- **`WebhookListener`**: recebe do Kafka e envia. Se falhar, o Spring Kafka volta a tentar após 10 s, 50 s, cerca de 4 min, 21 min e 1 h. À sexta falha, a entrega fica `DEAD` e o administrador pode reenviá-la.
- **`WebhookSender`**: faz o pedido HTTP e assina-o.
- **`WebhookUrlPolicy`**: recusa endereços internos, para ninguém usar o backend para espreitar a rede onde ele corre.

## Verificar a assinatura no sistema do cliente

O cabeçalho `X-Nego-Signature` tem a forma `t=<segundos>,v1=<assinatura>`. A assinatura é o HMAC-SHA256 de `<segundos>.<corpo do pedido>`, com o segredo do webhook do projecto. Em Node.js:

```js
const [t, v1] = header.split(",").map((part) => part.split("=")[1]);
const expected = crypto.createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex");
const valid = crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected));
```

O mesmo evento pode chegar mais de uma vez. Guarde o `X-Nego-Event-Id` e ignore os repetidos.
