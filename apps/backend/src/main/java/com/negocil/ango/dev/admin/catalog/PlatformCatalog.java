package com.negocil.ango.dev.admin.catalog;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogLookup;
import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.catalog.FormRules;
import com.negocil.ango.dev.common.catalog.ServiceRequest;
import com.negocil.ango.dev.common.catalog.ServiceResponse;
import com.negocil.ango.dev.common.catalog.ServiceVersion;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** O que a administração faz no catálogo: gerir os serviços da plataforma e aprovar os dos clientes. */
@Service
@Transactional
public class PlatformCatalog {

	private final CatalogServiceRepository services;

	private final CatalogLookup lookup;

	public PlatformCatalog(CatalogServiceRepository services, CatalogLookup lookup) {
		this.services = services;
		this.lookup = lookup;
	}

	@Transactional(readOnly = true)
	public List<ServiceResponse> all() {
		return services.findAllByOrderByIdDesc().stream().map(ServiceResponse::latest).toList();
	}

	@Transactional(readOnly = true)
	public List<ServiceResponse> inReview() {
		return services.findInReview()
			.stream()
			.map((version) -> ServiceResponse.of(version.getService(), version))
			.toList();
	}

	@Transactional(readOnly = true)
	public boolean exists(UUID id) {
		return services.findByUuid(id).isPresent();
	}

	/** Os serviços da plataforma ficam logo aprovados. */
	public ServiceResponse create(UUID id, ServiceRequest request) {
		return publish(new CatalogService(id, lookup.group(request.groupId()), null), request);
	}

	public ServiceResponse update(UUID id, ServiceRequest request) {
		CatalogService service = lookup.service(id);
		if (service.getOwner() != null) {
			throw ApiException.conflict("Só o dono pode alterar este serviço.");
		}
		return publish(service, request);
	}

	private ServiceResponse publish(CatalogService service, ServiceRequest request) {
		FormRules.checkDefinitions(request.forms());
		service.edit(lookup.group(request.groupId()), request);
		// Grava primeiro a versão, porque o serviço passa a apontar para ela. Depois de gravar, é preciso
		// voltar a lê-la do serviço: num serviço que já existia, o JPA guarda uma cópia do objecto.
		services.saveAndFlush(service);
		ServiceVersion version = service.latestVersion();
		version.approveDirectly();
		service.markApproved(version);
		return ServiceResponse.latest(service);
	}

	public ServiceResponse approve(User admin, UUID id) {
		CatalogService service = lookup.service(id);
		service.latestVersion().approve(admin);
		service.markApproved(service.latestVersion());
		return ServiceResponse.latest(service);
	}

	public ServiceResponse reject(User admin, UUID id, String reason) {
		CatalogService service = lookup.service(id);
		service.latestVersion().reject(admin, reason);
		return ServiceResponse.latest(service);
	}

	public ServiceResponse setSuspended(UUID id, boolean suspended) {
		CatalogService service = lookup.service(id);
		service.setSuspended(suspended);
		return ServiceResponse.latest(service);
	}

}
