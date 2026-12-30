-- O catálogo inicial usava nomes e logótipos de empresas reais, com as quais ainda não há integração.
-- Numa base de dados nova não muda nada: o nego-seed.json já traz os nomes inventados.
create temporary table renamed on commit drop as
select * from (values
    ('62338d6e-9198-40e1-a07d-ed2a6dcd05bb'::uuid, 'Fly Angola', '/logos/fly-angola.png', 'Negofly', '/logos/negofly.png'),
    ('c1c984b0-183a-4560-977e-652145c46164'::uuid, 'Taag', '/logos/taag.png', 'Cilair', '/logos/cilair.png'),
    ('aef2b7a9-77cd-446a-b2c1-a5ec1bfad87b'::uuid, 'Tap Portugal', '/logos/tap.webp', 'Voango', '/logos/voango.png'),
    ('28bf0ce0-7c44-4a4c-a1c0-307a090ae1a6'::uuid, 'Afrimoney', '/logos/afrimoney.png', 'Negomoney', '/logos/negomoney.png'),
    ('64fcce9e-efe9-48a8-8dd4-b2f0987945f1'::uuid, 'Unitel money', '/logos/unitel-money.png', 'Cilmoney', '/logos/cilmoney.png'),
    ('8d3bef19-3773-4d9b-8852-0221f41edcc2'::uuid, 'Ende', '/logos/ende.png', 'Ande', '/logos/ande.png'),
    ('522a5136-ffeb-4b16-ada4-58061fa13c82'::uuid, 'Epal', '/logos/epal.png', 'Epril', '/logos/epril.png'),
    ('4647b051-5e85-49b6-a234-ef6ff2d71132'::uuid, 'Africell', '/logos/africell.png', 'Negocel', '/logos/negocel.png'),
    ('7c24ef92-f6c4-4a55-a988-75e0cf18b50d'::uuid, 'Paratus', '/logos/paratus.png', 'Cilnet', '/logos/cilnet.png'),
    ('82af510e-738b-4fa8-a93f-04cff43ed268'::uuid, 'Unitel', '/logos/unitel.png', 'Telango', '/logos/telango.png'),
    ('236760a1-f939-43fc-a2a0-07b5e731f2c8'::uuid, 'DSTV', '/logos/dstv.png', 'NegoTV', '/logos/negotv.png'),
    ('24217936-9bf5-46c6-bed0-644d33cc73d6'::uuid, 'TVCabo', '/logos/tvcabo.png', 'Cilcabo', '/logos/cilcabo.png'),
    ('b1e75b82-1980-4acc-8cc1-a3f2b03e711d'::uuid, 'ZAP', '/logos/zap.png', 'Angoplay', '/logos/angoplay.png')
) as changes (service_id, old_name, old_logo, new_name, new_logo);

update service_versions version
set name = renamed.new_name, logo = renamed.new_logo
from renamed
join services service on service.uuid = renamed.service_id
where version.service_id = service.id and version.name = renamed.old_name;

update submissions submission
set service_name = renamed.new_name
from renamed
where submission.service_id = renamed.service_id and submission.service_name = renamed.old_name;

-- Cada publicação guarda uma cópia do nome e do logótipo. Muda só esses dois campos, serviço a serviço.
update flow_versions version
set content = jsonb_set(version.content, '{groups}', (
    select jsonb_agg(jsonb_set(flow_group.value, '{services}', (
        select coalesce(jsonb_agg(case when renamed.service_id is null then service.value
            else service.value || jsonb_build_object('name', renamed.new_name, 'logo', renamed.new_logo) end
            order by service.position), '[]')
        from jsonb_array_elements(flow_group.value -> 'services') with ordinality as service (value, position)
        left join renamed on renamed.service_id::text = service.value ->> 'id'
            and renamed.old_name = service.value ->> 'name'
    )) order by flow_group.position)
    from jsonb_array_elements(version.content -> 'groups') with ordinality as flow_group (value, position)
))
where jsonb_array_length(version.content -> 'groups') > 0;
