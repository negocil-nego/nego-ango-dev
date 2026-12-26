-- Esquema inicial. As colunas jsonb guardam estruturas lidas e escritas sempre por inteiro.

create table users (
    id            bigint generated always as identity primary key,
    uuid          uuid         not null unique,
    name          varchar(120) not null,
    username      varchar(60)  not null unique,
    email         varchar(200) not null,
    phone         varchar(30),
    logo          varchar(500),
    password_hash varchar(100),
    role          varchar(20)  not null check (role in ('ADMIN', 'CLIENT')),
    active        boolean      not null default true,
    created_at    timestamptz  not null
);
create unique index users_email_key on users (lower(email));

create table service_groups (
    id       bigint generated always as identity primary key,
    uuid     uuid         not null unique,
    name     varchar(120) not null unique,
    position int          not null default 0
);

-- Formulários base: modelos que se copiam para dentro de um serviço.
create table forms (
    id     bigint generated always as identity primary key,
    uuid   uuid         not null unique,
    name   varchar(120) not null,
    fields jsonb        not null
);

-- Um serviço sem owner_id pertence à plataforma.
create table services (
    id                  bigint generated always as identity primary key,
    uuid                uuid        not null unique,
    group_id            bigint      not null references service_groups (id),
    owner_id            bigint references users (id),
    approved_version_id bigint,
    suspended           boolean     not null default false,
    created_at          timestamptz not null
);
create index services_owner_idx on services (owner_id);

create table service_versions (
    id               bigint generated always as identity primary key,
    uuid             uuid         not null unique,
    service_id       bigint       not null references services (id) on delete cascade,
    number           int          not null,
    status           varchar(20)  not null check (status in ('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED')),
    name             varchar(120) not null,
    logo             varchar(500),
    forms            jsonb        not null,
    rejection_reason varchar(500),
    submitted_at     timestamptz,
    reviewed_at      timestamptz,
    reviewed_by      bigint references users (id),
    unique (service_id, number)
);
create index service_versions_review_idx on service_versions (submitted_at) where status = 'IN_REVIEW';
alter table services
    add constraint services_approved_version_fk foreign key (approved_version_id) references service_versions (id);

create table projects (
    id             bigint generated always as identity primary key,
    uuid           uuid         not null unique,
    owner_id       bigint       not null references users (id),
    name           varchar(120) not null,
    description    varchar(500),
    webhook_url    varchar(500),
    webhook_secret varchar(100) not null,
    draft          jsonb        not null,
    draft_revision int          not null default 0,
    created_at     timestamptz  not null,
    deleted_at     timestamptz
);
create index projects_owner_idx on projects (owner_id);

-- Cada publicação é uma cópia fixa: alterações ao rascunho não chegam aos SDKs.
create table flow_versions (
    id           bigint generated always as identity primary key,
    uuid         uuid        not null unique,
    project_id   bigint      not null references projects (id),
    number       int         not null,
    graph        jsonb       not null,
    content      jsonb       not null,
    published_at timestamptz not null,
    unique (project_id, number)
);

create table api_credentials (
    id            bigint generated always as identity primary key,
    uuid          uuid         not null unique,
    project_id    bigint       not null references projects (id),
    name          varchar(120) not null,
    api_key       varchar(60)  not null unique,
    password_hash varchar(64)  not null,
    created_at    timestamptz  not null,
    revoked_at    timestamptz
);
create index api_credentials_project_idx on api_credentials (project_id);

create table submissions (
    id              bigint generated always as identity primary key,
    uuid            uuid         not null unique,
    project_id      bigint       not null references projects (id),
    flow_version_id bigint       not null references flow_versions (id),
    service_id      uuid         not null,
    service_name    varchar(120) not null,
    form_id         varchar(60)  not null,
    form_name       varchar(120) not null,
    form_values     jsonb        not null,
    metadata        jsonb        not null,
    idempotency_key varchar(100) not null,
    created_at      timestamptz  not null,
    -- Impede que o mesmo envio repetido fique registado duas vezes.
    unique (project_id, idempotency_key)
);
create index submissions_project_idx on submissions (project_id, id desc);

create table webhook_deliveries (
    id            bigint generated always as identity primary key,
    uuid          uuid        not null unique,
    submission_id bigint      not null unique references submissions (id),
    status        varchar(20) not null check (status in ('PENDING', 'RETRYING', 'DELIVERED', 'DEAD', 'SKIPPED')),
    attempts      int         not null default 0,
    last_error    varchar(500),
    updated_at    timestamptz not null
);
create index webhook_deliveries_dead_idx on webhook_deliveries (updated_at desc) where status = 'DEAD';

-- Eventos à espera de seguir para o Kafka, gravados na mesma transacção que os dados.
create table outbox_events (
    id           bigint generated always as identity primary key,
    topic        varchar(100) not null,
    event_key    varchar(100) not null,
    payload      text         not null,
    created_at   timestamptz  not null
);
