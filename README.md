# nego-ango-dev

Monorepo com aplicações web e backend em `apps/` e recursos visuais em `assets/`.

## Estrutura

```text
.
├── apps/
│   ├── backend/           # Aplicação Spring Boot (Java 25, Web + PostgreSQL)
│   ├── web-client/        # Aplicação Next.js para clientes (porta 3000)
│   └── web-admin/         # Painel administrativo Next.js (porta 3001)
└── assets/                # Recursos visuais e logótipos de serviços
```

## Comandos

### Frontend (`pnpm` workspace)

```bash
# Instalar dependências
pnpm install

# Iniciar todas as aplicações web em desenvolvimento
pnpm dev

# Iniciar apenas uma aplicação
pnpm dev:client
pnpm dev:admin

# Build e lint
pnpm build
pnpm lint
```

### Backend (`apps/backend`)

```bash
cd apps/backend
./mvnw spring-boot:run
```
