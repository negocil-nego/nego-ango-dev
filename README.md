# nego-ango-dev

Plataforma para criar fluxos de serviços e apresentá-los noutras aplicações através de SDKs.

1. No `web-client`, o utilizador cria um projecto, arrasta serviços para o quadro, define os formulários e publica.
2. Gera uma chave e uma senha e coloca-as na sua aplicação, com um dos SDKs.
3. O SDK mostra os serviços e envia o formulário ao backend.
4. O backend regista a submissão e avisa o sistema do utilizador por webhook.

## Estrutura

| Pasta | O que contém |
| --- | --- |
| [`apps/backend`](apps/backend/README.md) | API em Spring Boot, PostgreSQL e Kafka |
| [`apps/web-client`](apps/web-client/README.md) | Projectos, editor e credenciais (porta 3000) |
| [`apps/web-admin`](apps/web-admin/README.md) | Administração e modo editor (porta 3001) |
| [`packages/web-core`](packages/web-core/README.md) | Componentes, sessão e pedidos, comuns às duas aplicações |
| [`packages/flow-editor`](packages/flow-editor/README.md) | Editor de fluxos, comum às duas aplicações |
| [`libs/react_sdk`](libs/react_sdk/README.md) | SDK React |
| [`libs/react_native_sdk`](libs/react_native_sdk/README.md) | SDK React Native |
| [`libs/flutter_sdk`](libs/flutter_sdk/README.md) | SDK Flutter |
| `assets/` | Logótipos dos serviços |

Cada pasta tem um README com a ordem em que convém ler o código. Para estudar o projecto, comece pelo do backend.

## Arrancar tudo

Precisa do Node 22.12 ou superior, do pnpm, do Java 25 e do Docker.

```bash
# 1. Backend, num terminal
cd apps/backend
docker compose up -d
./mvnw spring-boot:run

# 2. Aplicações web, noutro terminal, na raiz
pnpm install
pnpm dev
```

- http://localhost:3000: crie uma conta e um projecto.
- http://localhost:3001: entre com `yango.owner.seed@example.com` e a senha `admin-local-2026`.

## Verificar

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

O backend e os SDKs móveis têm os seus próprios comandos, nos respectivos README.
