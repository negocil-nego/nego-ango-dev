package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.ServiceVersion;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.project.ProjectStatus;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

/** Um projecto no quadro ou na tabela. */
public record ProjectRow(UUID id, String name, String description, String ownerName, String ownerEmail,
		ProjectStatus status, String rejectionReason, List<ServiceLabel> services, Integer publishedVersion,
		Instant createdAt) {

	/** O nome e o logótipo que o serviço tem agora. */
	public record ServiceLabel(UUID id, String name, String logo) {

		static ServiceLabel of(CatalogService service) {
			ServiceVersion version = (service.getApprovedVersion() != null) ? service.getApprovedVersion()
					: service.latestVersion();
			return new ServiceLabel(service.getUuid(), version.getName(), version.getLogo());
		}

	}

	static ProjectRow of(Project project, ProjectFlow flow, Map<UUID, CatalogService> catalog) {
		return new ProjectRow(project.getUuid(), project.getName(), project.getDescription(),
				project.getOwner().getName(), project.getOwner().getEmail(), project.getReview().getStatus(),
				project.getReview().getReason(),
				flow.serviceIds().stream().map(catalog::get).filter(Objects::nonNull).map(ServiceLabel::of).toList(),
				flow.version(), project.getCreatedAt());
	}

}
