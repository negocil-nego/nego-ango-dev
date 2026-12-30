# Backend

API da plataforma Nego Ango Dev, em Spring Boot 4 e Java 25. Guarda os dados em PostgreSQL e usa o Kafka para entregar os webhooks.

## Arrancar

Precisa do Java 25 e do Docker.

```bash
docker compose up -d       # PostgreSQL e Kafka
./mvnw spring-boot:run     # API em http://localhost:8080
```

No primeiro arranque, as tabelas são criadas e o `nego-seed.json` é carregado. Os serviços das pastas de `db/seed`, como `tv-and-streaming`, entram em qualquer arranque em que ainda não existam. O [README do seed](src/main/resources/db/seed/README.md) explica como acrescentar um. O administrador local entra com `yango.owner.seed@example.com` e a senha `admin-local-2026`, definida em `application-dev.yaml`.

- Documentação da API: http://localhost:8080/swagger-ui.html (só as rotas que não exigem início de sessão)
- Estado: http://localhost:8080/actuator/health

## Testes

```bash
./mvnw test
```

Os testes criam um PostgreSQL e um Kafka próprios em Docker, por isso não tocam nos seus dados. Leia primeiro o `WebhookTests`: mostra o percurso completo, desde publicar um fluxo até o webhook chegar assinado. Os passos que se repetem estão no `IntegrationTest` e no `SubmissionTest`.

## Como o código está organizado

O backend é um só programa, dividido em três pastas em `src/main/java/com/negocil/ango/dev`:

| Pasta | O que tem |
| --- | --- |
| [`admin`](src/main/java/com/negocil/ango/dev/admin/README.md) | Tudo o que só o painel de administração usa |
| [`client`](src/main/java/com/negocil/ango/dev/client/README.md) | Tudo o que só a aplicação dos clientes e os SDKs usam |
| [`common`](src/main/java/com/negocil/ango/dev/common/README.md) | O que os dois partilham |

```text
admin ──> common <── client
```

As setas mostram quem pode usar quem. O `admin` e o `client` não se conhecem, e o `common` não conhece nenhum dos dois. O `ModuleBoundariesTests` falha se alguém quebrar esta regra.

O mesmo assunto tem o mesmo nome nas três pastas. Nos contratos, por exemplo, `common/publisher` tem a tabela, `client/publisher` recebe o documento e `admin/publisher` aprova-o.

O `Application.java` fica ao lado das três pastas. É a classe que arranca o backend, e o Spring procura o código a partir da pasta onde ela está. Por isso encontra o `admin`, o `client` e o `common` sem configuração, e não deve sair dali.

### Ficar só com o backend do admin

Apague estas duas pastas e mais nada:

1. `src/main/java/com/negocil/ango/dev/client`
2. `src/test/java/com/negocil/ango/dev/client`

Os testes que sobram confirmam que o admin continua a arrancar e a responder. As migrações ficam todas, porque a base de dados tem um só histórico.

### Por onde começar a estudar

1. [`common/core`](src/main/java/com/negocil/ango/dev/common/core/README.md): erros e geração de segredos.
2. [`common/config`](src/main/java/com/negocil/ango/dev/common/config/README.md): segurança e propriedades.
3. [`common/auth`](src/main/java/com/negocil/ango/dev/common/auth/README.md): contas, entrada e perfis.
4. [`common/catalog`](src/main/java/com/negocil/ango/dev/common/catalog/README.md): grupos, serviços, formulários e aprovação.
5. [`client/project`](src/main/java/com/negocil/ango/dev/client/project/README.md): projectos, fluxo, publicação e credenciais.
6. [`client/sdk`](src/main/java/com/negocil/ango/dev/client/sdk/README.md): o que os SDKs chamam.
7. [`common/webhook`](src/main/java/com/negocil/ango/dev/common/webhook/README.md): Kafka e entrega ao sistema do cliente.
8. [`common/document`](src/main/java/com/negocil/ango/dev/common/document/README.md): ficheiros enviados e os seus links curtos.
9. [`common/publisher`](src/main/java/com/negocil/ango/dev/common/publisher/README.md): quem publica, contratos e modo de teste.
10. [`admin/seed`](src/main/java/com/negocil/ango/dev/admin/seed/README.md): os dados que entram no arranque.
11. [`admin/role`](src/main/java/com/negocil/ango/dev/admin/role/README.md): cargos e permissões do painel.
12. [`admin/audit`](src/main/java/com/negocil/ango/dev/admin/audit/README.md): registo do que os administradores alteram.

Os nomes dizem o papel de cada classe:

| Nome | Papel |
| --- | --- |
| `...Controller` | Recebe o pedido HTTP e devolve a resposta |
| `...Service`, `...Manager` | Contém as regras |
| `...Repository` | Lê e grava na base de dados |
| `...Request`, `...Response` | Formato do que entra e do que sai |
| Sem sufixo, como `Project` | Uma linha de uma tabela |

## Rotas

| Caminho | Quem pode usar | Pasta |
| --- | --- | --- |
| `/api/auth/**` | Qualquer pessoa: criar conta e entrar | `common/auth` (senha) e `client/auth` (Firebase) |
| `/api/public/**` | SDKs, com a chave e a senha do projecto | `client/sdk` |
| `/api/client/**` | Utilizadores com sessão iniciada | `client` |
| `/api/admin/**` | Administradores cujo cargo tenha a permissão da rota | `admin` |
| `/api/d/{código}` | O dono do documento e os administradores que vêem documentos ou projectos | `common/document` |

As rotas de cliente e de admin levam o cabeçalho `Authorization: Bearer <token>`, com o token devolvido pela entrada.

## Base de dados

O esquema está em `src/main/resources/db/migration`. O Flyway aplica cada ficheiro uma única vez, por ordem. Para mudar uma tabela, **crie um ficheiro novo** (`V2__...sql`) e não edite um que já correu.

## Configuração com o `.env`

O backend lê o ficheiro `apps/backend/.env` ao arrancar. Para o criar, copie o exemplo:

```bash
cp .env.example .env
```

O `application.yaml` importa o ficheiro com `spring.config.import` e usa os valores em expressões como `${DATABASE_URL:...}`. O que vem depois dos dois pontos é o valor usado quando a variável não está definida.

- Escreva os valores sem aspas, porque as aspas passariam a fazer parte do valor.
- O endereço da base de dados começa por `jdbc:postgresql://`.
- No Neon, use a ligação directa, sem `-pooler` no endereço, porque o Flyway precisa dela.
- No Aiven, use a porta de SASL, que é diferente da porta dos certificados.
- Uma variável de ambiente do sistema tem prioridade sobre o `.env`.
- O `.env` não vai para o git nem para a imagem Docker. Em produção, defina as variáveis no Railway ou no Render.

## Variáveis

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Por exemplo, `jdbc:postgresql://servidor:5432/nego_ango` |
| `DATABASE_USERNAME`, `DATABASE_PASSWORD` | Acesso à base de dados |
| `KAFKA_BOOTSTRAP_SERVERS` | Endereço do Kafka |
| `KAFKA_SECURITY_PROTOCOL` | `SASL_SSL` num serviço como o Aiven. Vazio no Kafka local |
| `KAFKA_USERNAME`, `KAFKA_PASSWORD` | Utilizador do Kafka, com `SCRAM-SHA-256` |
| `KAFKA_CA_FILE` | Caminho do certificado `ca.pem` do serviço, obrigatório com `SASL_SSL` |
| `ANGO_JWT_SECRET` | Assina os tokens. Obrigatória, com 32 caracteres ou mais |
| `ANGO_ADMIN_PASSWORD` | Senha do administrador, lida só no primeiro arranque |
| `ANGO_SEED_ENABLED` | `false` para não carregar o seed |
| `FIREBASE_PROJECT_ID` | Projecto do Firebase das contas dos clientes. Por omissão, `nego-ango-dev` |
| `FIREBASE_STORAGE_BUCKET` | Onde ficam os documentos. Por omissão, `nego-ango-dev.firebasestorage.app` |
| `FIREBASE_CREDENTIALS_FILE` | Chave da conta de serviço. Por omissão, o ficheiro que está em `secrects/` |

O `Dockerfile` cria a imagem para o Railway ou o Render.

### No Render

O `.env` e o `ca.pem` não vão para o git, por isso o Render precisa de os receber à parte, em **Environment**:

1. Em **Environment Variables**, importe as variáveis do `.env`.
2. Em **Secret Files**, crie `ca.pem` com o conteúdo do certificado do Aiven.
3. Mude `KAFKA_CA_FILE` para `/etc/secrets/ca.pem`, que é onde o Render põe o ficheiro.

4. Em **Settings**, na secção **Health Checks**, ponha `/actuator/health/liveness`.
5. Em **Secret Files**, crie também `firebase.json` com o conteúdo da chave da conta de serviço, e ponha `/etc/secrets/firebase.json` em `FIREBASE_CREDENTIALS_FILE`.

### A chave do Firebase

A pasta `secrects/` está no `.gitignore` e no `.dockerignore`, por isso a chave nunca chega ao GitHub nem à imagem Docker. Noutro computador, copie o ficheiro à mão para `apps/backend/secrects/`. Sem ele, o backend arranca na mesma e só o envio e a abertura de documentos falham.

### Ver se o backend está no ar

As duas rotas são públicas e respondem `{"status":"UP"}`:

| Rota | O que verifica |
| --- | --- |
| `/actuator/health` | A aplicação e a base de dados. Sem base de dados, responde 503 e `DOWN` |
| `/actuator/health/liveness` | Só a aplicação. É a indicada para o Render, que reinicia o serviço quando a verificação falha |

O Kafka não entra em nenhuma delas. A raiz `/` responde 401, porque exige início de sessão.

### Erro `OutOfMemoryError` no Kafka

Sem `KAFKA_SECURITY_PROTOCOL=SASL_SSL`, o cliente Kafka lê a resposta cifrada do Aiven como se fosse o tamanho de uma mensagem, tenta reservar centenas de MB e falha com `OutOfMemoryError`.
