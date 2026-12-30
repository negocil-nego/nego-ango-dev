-- Ficheiros enviados pelos utilizadores. O conteúdo fica no armazenamento, em storage_key; para fora só sai o código do link curto.
create table documents (
    id           bigint generated always as identity primary key,
    uuid         uuid         not null unique,
    owner_id     bigint       not null references users (id),
    code         varchar(20)  not null unique,
    storage_key  varchar(200) not null unique,
    name         varchar(200) not null,
    content_type varchar(60)  not null,
    size         bigint       not null,
    created_at   timestamptz  not null
);
create index documents_owner_idx on documents (owner_id);

-- Quem publica: uma pessoa ou uma empresa. Há um registo por conta.
create table publisher_profiles (
    id                   bigint generated always as identity primary key,
    uuid                 uuid         not null unique,
    owner_id             bigint       not null unique references users (id),
    kind                 varchar(20)  not null check (kind in ('PERSON', 'COMPANY')),
    name                 varchar(120) not null,
    email                varchar(200) not null,
    phone                varchar(30)  not null,
    commercial           boolean      not null,
    -- O BI de uma pessoa ou o alvará comercial de uma empresa.
    identity_document_id bigint       not null references documents (id),
    -- A conformidade de dívida na AGT.
    tax_document_id      bigint references documents (id),
    status               varchar(20)  not null check (status in ('IN_REVIEW', 'APPROVED', 'REJECTED')),
    revision             int          not null,
    rejection_reason     varchar(500),
    submitted_at         timestamptz  not null,
    reviewed_at          timestamptz,
    reviewed_by          bigint references users (id),
    created_at           timestamptz  not null,
    -- Só uma pessoa sem actividade comercial dispensa o documento da AGT.
    check (tax_document_id is not null or (kind = 'PERSON' and not commercial))
);
create index publisher_profiles_status_idx on publisher_profiles (status, submitted_at);

-- A autorização da empresa de um serviço para esta conta o usar. Sem uma aprovada, o serviço fica em modo de teste.
create table service_contracts (
    id               bigint generated always as identity primary key,
    uuid             uuid        not null unique,
    owner_id         bigint      not null references users (id),
    service_id       bigint      not null references services (id) on delete cascade,
    document_id      bigint      not null references documents (id),
    status           varchar(20) not null check (status in ('IN_REVIEW', 'APPROVED', 'REJECTED')),
    revision         int         not null,
    rejection_reason varchar(500),
    submitted_at     timestamptz not null,
    reviewed_at      timestamptz,
    reviewed_by      bigint references users (id),
    created_at       timestamptz not null,
    unique (owner_id, service_id)
);
create index service_contracts_status_idx on service_contracts (status, submitted_at);
