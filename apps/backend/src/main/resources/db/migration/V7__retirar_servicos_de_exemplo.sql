-- Retira os serviços de exemplo do primeiro nego-seed.json. Ficam os das pastas de db/seed e os dos clientes.
-- Numa base de dados nova não muda nada.
create temporary table example_services on commit drop as
select id, uuid from services
where owner_id is null and uuid in (
    '62338d6e-9198-40e1-a07d-ed2a6dcd05bb', -- Negofly
    'c1c984b0-183a-4560-977e-652145c46164', -- Cilair
    'aef2b7a9-77cd-446a-b2c1-a5ec1bfad87b', -- Voango
    '28bf0ce0-7c44-4a4c-a1c0-307a090ae1a6', -- Negomoney
    '64fcce9e-efe9-48a8-8dd4-b2f0987945f1', -- Cilmoney
    '8d3bef19-3773-4d9b-8852-0221f41edcc2', -- Ande
    '522a5136-ffeb-4b16-ada4-58061fa13c82', -- Epril
    '4647b051-5e85-49b6-a234-ef6ff2d71132', -- Negocel
    '7c24ef92-f6c4-4a55-a988-75e0cf18b50d', -- Cilnet
    '82af510e-738b-4fa8-a93f-04cff43ed268', -- Telango
    '236760a1-f939-43fc-a2a0-07b5e731f2c8', -- NegoTV
    '24217936-9bf5-46c6-bed0-644d33cc73d6', -- Cilcabo
    'b1e75b82-1980-4acc-8cc1-a3f2b03e711d'  -- Angoplay
);

-- Um rascunho com um serviço que não existe não se pode gravar. Saem os serviços e os grupos que ficam vazios.
-- A revisão sobe para um editor que já esteja aberto não voltar a gravar a versão antiga.
-- As publicações antigas ficam como estão: os SDKs já escondem os serviços que deixam de existir.
update projects project
set draft_revision = draft_revision + 1,
    draft = jsonb_set(project.draft, '{groups}', (
        select coalesce(jsonb_agg(jsonb_set(cleaned.value, '{services}', cleaned.services) order by cleaned.position)
            filter (where cleaned.services <> '[]' or cleaned.value -> 'services' = '[]'), '[]')
        from (
            select flow_group.value, flow_group.position, (
                select coalesce(jsonb_agg(node.value order by node.position), '[]')
                from jsonb_array_elements(flow_group.value -> 'services') with ordinality as node (value, position)
                where node.value ->> 'serviceId' not in (select uuid::text from example_services)
            ) as services
            from jsonb_array_elements(project.draft -> 'groups') with ordinality as flow_group (value, position)
        ) cleaned
    ))
where exists (
    select 1
    from jsonb_array_elements(project.draft -> 'groups') as flow_group (value),
        jsonb_array_elements(flow_group.value -> 'services') as node (value)
    where node.value ->> 'serviceId' in (select uuid::text from example_services)
);

update services set approved_version_id = null where id in (select id from example_services);
delete from services where id in (select id from example_services);
