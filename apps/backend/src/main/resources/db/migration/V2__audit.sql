-- O que cada administrador mudou. O nome fica copiado, para o registo se ler mesmo depois de o alvo ser eliminado.
create table audit_entries (
    id         bigint generated always as identity primary key,
    uuid       uuid         not null unique,
    user_id    bigint       not null references users (id),
    action     varchar(40)  not null,
    target     varchar(200) not null,
    created_at timestamptz  not null
);
