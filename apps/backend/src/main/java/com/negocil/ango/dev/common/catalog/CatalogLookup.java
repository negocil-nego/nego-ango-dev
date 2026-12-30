package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Procura serviços e grupos, e responde com um erro claro quando não existem. */
@Component
public class CatalogLookup {

	private final CatalogServiceRepository services;

	private final ServiceGroupRepository groups;

	CatalogLookup(CatalogServiceRepository services, ServiceGroupRepository groups) {
		this.services = services;
		this.groups = groups;
	}

	public CatalogService service(UUID id) {
		return services.findByUuid(id).orElseThrow(() -> ApiException.notFound("Serviço não encontrado."));
	}

	/** Um serviço de outra pessoa responde como inexistente, para não revelar que existe. */
	public CatalogService owned(User owner, UUID id) {
		CatalogService service = service(id);
		if (!service.isOwnedBy(owner)) {
			throw ApiException.notFound("Serviço não encontrado.");
		}
		return service;
	}

	public ServiceGroup group(UUID id) {
		return groups.findByUuid(id).orElseThrow(() -> ApiException.invalid("O grupo indicado não existe."));
	}

}
