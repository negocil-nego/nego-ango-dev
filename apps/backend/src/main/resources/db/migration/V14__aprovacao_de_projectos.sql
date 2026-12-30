-- O administrador aprova cada projecto. DRAFT é um projecto que nunca foi publicado.
alter table projects
    add column review_status       varchar(20) not null default 'DRAFT'
        check (review_status in ('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED')),
    add column review_reason       varchar(500),
    add column review_submitted_at timestamptz,
    add column reviewed_at         timestamptz,
    add column reviewed_by         bigint references users (id);
alter table projects alter column review_status drop default;
create index projects_review_idx on projects (review_status, id desc) where deleted_at is null;

-- Os projectos já publicados ficam por aprovar.
update projects p
set review_status = 'IN_REVIEW', review_submitted_at = v.published_at
from (select project_id, max(published_at) as published_at from flow_versions group by project_id) v
where v.project_id = p.id;

-- Excepto os que já podiam ter serviços a funcionar a sério, para nenhuma aplicação parar com esta migração:
-- os de administradores, os de quem tem um contrato aprovado e os de quem tem serviços próprios aprovados.
update projects p
set review_status = 'APPROVED', reviewed_at = now()
where p.review_status = 'IN_REVIEW'
  and (exists (select 1 from users u where u.id = p.owner_id and u.role = 'ADMIN')
    or exists (select 1 from service_contracts c where c.owner_id = p.owner_id and c.status = 'APPROVED')
    or exists (select 1 from services s where s.owner_id = p.owner_id and s.approved_version_id is not null));
