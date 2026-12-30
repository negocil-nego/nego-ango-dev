package com.negocil.ango.dev.admin.overview;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Em quantos projectos está cada serviço. Os fluxos estão em jsonb, por isso a conta é feita em SQL. */
@Component
class ServiceUsage {

	/** Conta o fluxo publicado ou, se o projecto nunca foi publicado, o rascunho. O id do serviço tem nomes diferentes. */
	private static final String QUERY = """
			with latest as (
			    select distinct on (project_id) project_id, content from flow_versions order by project_id, number desc
			)
			select coalesce(service ->> 'serviceId', service ->> 'id') as service_id, count(distinct p.id) as projects
			from projects p
			left join latest l on l.project_id = p.id
			cross join lateral jsonb_path_query(coalesce(l.content, p.draft), '$.groups[*].services[*]') as service
			where p.deleted_at is null
			group by 1
			""";

	private final JdbcClient jdbc;

	ServiceUsage(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	Map<UUID, Long> projectsByService() {
		Map<UUID, Long> usage = new HashMap<>();
		jdbc.sql(QUERY).query((row) -> {
			usage.put(UUID.fromString(row.getString("service_id")), row.getLong("projects"));
		});
		return usage;
	}

}
