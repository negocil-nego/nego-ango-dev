package com.negocil.ango.dev.common.catalog;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Mostra a versão mais recente e indica se já existe uma aprovada em uso. */
public record ServiceResponse(UUID id, UUID groupId, String groupName, String ownerName, String name, String logo,
		String value, List<FormDefinition> forms, int version, VersionStatus status, boolean published, boolean suspended,
		String rejectionReason, Instant submittedAt) {

	public static ServiceResponse latest(CatalogService service) {
		return of(service, service.latestVersion());
	}

	public static ServiceResponse of(CatalogService service, ServiceVersion version) {
		return new ServiceResponse(service.getUuid(), service.getGroup().getUuid(), service.getGroup().getName(),
				(service.getOwner() != null) ? service.getOwner().getName() : null, version.getName(),
				version.getLogo(), version.getValue(), version.getForms(), version.getNumber(), version.getStatus(),
				service.getApprovedVersion() != null, service.isSuspended(), version.getRejectionReason(),
				version.getSubmittedAt());
	}

}
