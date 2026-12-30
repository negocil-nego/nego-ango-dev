package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.project.ProjectStatus;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** As listas de projectos do painel. Lê os serviços de uma página inteira de uma vez. */
@Service
@Transactional(readOnly = true)
public class ProjectListing {

	private final ReviewedProjectRepository projects;

	private final LatestFlowRepository flows;

	private final CatalogServiceRepository services;

	ProjectListing(ReviewedProjectRepository projects, LatestFlowRepository flows, CatalogServiceRepository services) {
		this.projects = projects;
		this.flows = flows;
		this.services = services;
	}

	/** Sem estado, devolve os projectos de todos. Os mais recentes aparecem primeiro. */
	public Page<ProjectRow> list(String search, ProjectStatus status, int page, int size) {
		List<ProjectStatus> statuses = (status != null) ? List.of(status) : List.of(ProjectStatus.values());
		Page<Project> found = projects.search(search.strip(), statuses,
				PageRequest.of(Math.max(page, 0), size, Sort.by("id").descending()));
		return new PageImpl<>(rows(found.getContent()), found.getPageable(), found.getTotalElements());
	}

	/** Todos os estados aparecem, mesmo os que não têm projectos. */
	public Map<ProjectStatus, Long> totals() {
		Map<ProjectStatus, Long> totals = new EnumMap<>(ProjectStatus.class);
		for (ProjectStatus status : ProjectStatus.values()) {
			totals.put(status, 0L);
		}
		projects.countByStatus().forEach((row) -> totals.put(row.status(), row.total()));
		return totals;
	}

	private List<ProjectRow> rows(List<Project> page) {
		Map<Long, FlowVersion> latest = flows.findLatest(page)
			.stream()
			.collect(Collectors.toMap((version) -> version.getProject().getId(), Function.identity()));
		Map<Long, ProjectFlow> byProject = page.stream()
			.collect(Collectors.toMap(Project::getId, (project) -> ProjectFlow.of(project, latest.get(project.getId()))));
		Map<UUID, CatalogService> catalog = services
			.findByUuidIn(byProject.values().stream().flatMap((flow) -> flow.serviceIds().stream()).distinct().toList())
			.stream()
			.collect(Collectors.toMap(CatalogService::getUuid, Function.identity()));
		return page.stream()
			.map((project) -> ProjectRow.of(project, byProject.get(project.getId()), catalog))
			.toList();
	}

}
