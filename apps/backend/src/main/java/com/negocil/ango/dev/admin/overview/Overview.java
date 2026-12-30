package com.negocil.ango.dev.admin.overview;

import com.negocil.ango.dev.admin.project.ProjectRow;
import com.negocil.ango.dev.common.auth.UserResponse;
import com.negocil.ango.dev.common.project.ProjectStatus;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Tudo o que a página inicial do painel mostra, numa só resposta. As duas listas vêm a nulo para quem não tem
 * permissão para ver utilizadores ou projectos.
 */
record Overview(Totals totals, Map<ProjectStatus, Long> projectsByStatus, List<GroupUsage> groups,
		List<UserResponse> latestUsers, List<ProjectRow> latestProjects) {

	record Totals(long users, long groups, long services, long projects) {
	}

	record GroupUsage(UUID id, String name, List<ServiceProjects> services) {
	}

	/** {@code projects} é o número de projectos que usam o serviço. */
	record ServiceProjects(UUID id, String name, String logo, long projects) {
	}

}
