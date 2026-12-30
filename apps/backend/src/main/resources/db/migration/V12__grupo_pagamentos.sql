-- O nego-seed.json só cria os grupos com a base de dados vazia, por isso o grupo novo entra aqui nas que já existem.
-- Numa base de dados nova não muda nada: o grupo vem do seed, com o mesmo uuid.
insert into service_groups (uuid, name, position)
select '525293b3-0b31-4795-bab2-e18757a10ecf', 'Pagamentos', coalesce(max(position), 0) + 1
from service_groups
having exists (select 1 from users)
    and not exists (select 1 from service_groups where name = 'Pagamentos');
