package com.negocil.ango.dev.catalog;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Procura serviços e grupos, e responde com um erro claro quando não existem. */
@Component
class CatalogLookup {

	private final CatalogServiceRepository services;

	private final ServiceGroupRepository groups;

	CatalogLookup(CatalogServiceRepository services, ServiceGroupRepository groups) {
		this.services = services;
		this.groups = groups;
	}

	CatalogService service(UUID id) {
		return services.findByUuid(id).orElseThrow(() -> ApiException.notFound("Serviço não encontrado."));
	}

	/** Um serviço de outra pessoa responde como inexistente, para não revelar que existe. */
	CatalogService owned(User owner, UUID id) {
		CatalogService service = service(id);
		if (!service.isOwnedBy(owner)) {
			throw ApiException.notFound("Serviço não encontrado.");
		}
		return service;
	}

	ServiceGroup group(UUID id) {
		return groups.findByUuid(id).orElseThrow(() -> ApiException.invalid("O grupo indicado não existe."));
	}

}
