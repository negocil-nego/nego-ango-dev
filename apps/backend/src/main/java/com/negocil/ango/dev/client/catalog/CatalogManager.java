package com.negocil.ango.dev.client.catalog;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogLookup;
import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.catalog.FormRules;
import com.negocil.ango.dev.common.catalog.ServiceRequest;
import com.negocil.ango.dev.common.catalog.ServiceResponse;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** O que os clientes fazem no catálogo: ver, criar, alterar e enviar para aprovação. */
@Service
@Transactional
public class CatalogManager {

	private final CatalogServiceRepository services;

	private final CatalogLookup lookup;

	public CatalogManager(CatalogServiceRepository services, CatalogLookup lookup) {
		this.services = services;
		this.lookup = lookup;
	}

	@Transactional(readOnly = true)
	public List<ServiceResponse> available() {
		return services.findAvailable()
			.stream()
			.map((service) -> ServiceResponse.of(service, service.getApprovedVersion()))
			.toList();
	}

	@Transactional(readOnly = true)
	public List<ServiceResponse> ownedBy(User owner) {
		return services.findByOwnerOrderByIdDesc(owner).stream().map(ServiceResponse::latest).toList();
	}

	public ServiceResponse create(User owner, ServiceRequest request) {
		FormRules.checkDefinitions(request.forms());
		CatalogService service = new CatalogService(UUID.randomUUID(), lookup.group(request.groupId()), owner);
		service.edit(service.getGroup(), request);
		services.save(service);
		return ServiceResponse.latest(service);
	}

	public ServiceResponse update(User owner, UUID id, ServiceRequest request) {
		FormRules.checkDefinitions(request.forms());
		CatalogService service = lookup.owned(owner, id);
		service.edit(lookup.group(request.groupId()), request);
		services.flush();
		return ServiceResponse.latest(service);
	}

	public ServiceResponse submit(User owner, UUID id) {
		CatalogService service = lookup.owned(owner, id);
		service.latestVersion().submit();
		return ServiceResponse.latest(service);
	}

	public void delete(User owner, UUID id) {
		CatalogService service = lookup.owned(owner, id);
		if (service.getApprovedVersion() != null) {
			throw ApiException.conflict("Um serviço já aprovado não pode ser eliminado, porque pode estar em uso.");
		}
		services.delete(service);
	}

}
