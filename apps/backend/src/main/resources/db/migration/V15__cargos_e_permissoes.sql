-- Os cargos de quem usa o painel de administração. Cada cargo tem uma lista de permissões.
create table admin_roles (
    id          bigint generated always as identity primary key,
    uuid        uuid        not null unique,
    name        varchar(60) not null,
    description varchar(200),
    -- Tem todas as permissões, mesmo as que forem criadas no futuro. Não se altera nem se elimina.
    full_access boolean     not null default false,
    created_at  timestamptz not null
);
create unique index admin_roles_name_idx on admin_roles (lower(name));

create table admin_role_permissions (
    role_id    bigint      not null references admin_roles (id) on delete cascade,
    permission varchar(40) not null,
    primary key (role_id, permission)
);

insert into admin_roles (uuid, name, description, full_access, created_at)
values (gen_random_uuid(), 'Administrador', 'Acesso a todo o painel.', true, now());

-- Os administradores que já existem ficam com acesso total, para ninguém perder o que já podia fazer.
alter table users add column admin_role_id bigint references admin_roles (id);
update users set admin_role_id = (select id from admin_roles where full_access) where role = 'ADMIN';
alter table users add constraint users_admin_role_check check ((role = 'ADMIN') = (admin_role_id is not null));
create index users_admin_role_idx on users (admin_role_id) where admin_role_id is not null;
