package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.client.submission.SubmissionSummary.ServiceTotal;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Faz as contas das submissões de um projecto na base de dados, sem as ler uma a uma. */
@Component
class SubmissionTotals {

	private static final String BY_STATUS = """
			select d.status, count(*) as total
			from submissions s
			join webhook_deliveries d on d.submission_id = s.id
			where s.project_id = :project
			group by d.status
			""";

	/** O nome é o do envio mais recente, porque o serviço pode ter mudado de nome entretanto. */
	private static final String BY_SERVICE = """
			with used as (
			    select service_id, (array_agg(service_name order by id desc))[1] as name, count(*) as total
			    from submissions
			    where project_id = :project
			    group by service_id
			)
			select used.service_id, used.name, v.logo, used.total
			from used
			left join services c on c.uuid = used.service_id
			left join service_versions v on v.id = c.approved_version_id
			order by used.total desc, used.name
			""";

	private final JdbcClient jdbc;

	SubmissionTotals(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	SubmissionSummary of(Project project) {
		Map<DeliveryStatus, Long> byStatus = byStatus(project);
		long total = byStatus.values().stream().mapToLong(Long::longValue).sum();
		return new SubmissionSummary(total, byStatus, byService(project));
	}

	/** Todos os estados aparecem, mesmo os que não têm submissões. */
	private Map<DeliveryStatus, Long> byStatus(Project project) {
		Map<DeliveryStatus, Long> totals = new EnumMap<>(DeliveryStatus.class);
		for (DeliveryStatus status : DeliveryStatus.values()) {
			totals.put(status, 0L);
		}
		jdbc.sql(BY_STATUS).param("project", project.getId()).query((row) -> {
			totals.put(DeliveryStatus.valueOf(row.getString("status")), row.getLong("total"));
		});
		return totals;
	}

	private List<ServiceTotal> byService(Project project) {
		return jdbc.sql(BY_SERVICE)
			.param("project", project.getId())
			.query((row, number) -> new ServiceTotal(row.getObject("service_id", UUID.class), row.getString("name"),
					row.getString("logo"), row.getLong("total")))
			.list();
	}

}
