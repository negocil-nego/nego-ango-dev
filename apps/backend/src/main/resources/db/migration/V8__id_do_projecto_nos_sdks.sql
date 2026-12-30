-- O id que os SDKs usam passa a poder ser trocado e desactivado, sem mexer no uuid interno do projecto.
-- Os projectos que já existem ficam com o id que as aplicações já conhecem.
alter table projects add column sdk_id uuid;
alter table projects add column sdk_id_disabled_at timestamptz;
update projects set sdk_id = uuid;
alter table projects alter column sdk_id set not null;
alter table projects add constraint projects_sdk_id_key unique (sdk_id);
