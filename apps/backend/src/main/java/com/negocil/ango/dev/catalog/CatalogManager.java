package com.negocil.ango.dev.catalog;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Criação, alteração e aprovação dos serviços do catálogo. */
@Service
@Transactional
public class CatalogManager {

	private final CatalogServiceRepository services;

	private final ServiceGroupRepository groups;

	public CatalogManager(CatalogServiceRepository services, ServiceGroupRepository groups) {
		this.services = services;
		this.groups = groups;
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

	public ServiceResponse create(User owner, ServiceRequest request) {
		FormRules.checkDefinitions(request.forms());
		CatalogService service = new CatalogService(UUID.randomUUID(), group(request.groupId()), owner);
		service.edit(service.getGroup(), request.name().strip(), request.logo(), request.forms());
		services.save(service);
		return ServiceResponse.latest(service);
	}

	public ServiceResponse update(User owner, UUID id, ServiceRequest request) {
		FormRules.checkDefinitions(request.forms());
		CatalogService service = owned(owner, id);
		service.edit(group(request.groupId()), request.name().strip(), request.logo(), request.forms());
		services.flush();
		return ServiceResponse.latest(service);
	}

	public ServiceResponse submit(User owner, UUID id) {
		CatalogService service = owned(owner, id);
		service.latestVersion().submit();
		return ServiceResponse.latest(service);
	}

	public void delete(User owner, UUID id) {
		CatalogService service = owned(owner, id);
		if (service.getApprovedVersion() != null) {
			throw ApiException.conflict("Um serviço já aprovado não pode ser eliminado, porque pode estar em uso.");
		}
		services.delete(service);
	}

	/** Os serviços da plataforma ficam logo aprovados. */
	public ServiceResponse createPlatformService(UUID id, ServiceRequest request) {
		return publish(new CatalogService(id, group(request.groupId()), null), request);
	}

	public ServiceResponse updatePlatformService(UUID id, ServiceRequest request) {
		CatalogService service = find(id);
		if (service.getOwner() != null) {
			throw ApiException.conflict("Só o dono pode alterar este serviço.");
		}
		return publish(service, request);
	}

	private ServiceResponse publish(CatalogService service, ServiceRequest request) {
		FormRules.checkDefinitions(request.forms());
		ServiceVersion version = service.edit(group(request.groupId()), request.name().strip(), request.logo(),
				request.forms());
		// Grava primeiro a versão, porque o serviço passa a apontar para ela.
		services.saveAndFlush(service);
		version.approveDirectly();
		service.markApproved(version);
		return ServiceResponse.latest(service);
	}

	public ServiceResponse approve(User admin, UUID id) {
		CatalogService service = find(id);
		service.latestVersion().approve(admin);
		service.markApproved(service.latestVersion());
		return ServiceResponse.latest(service);
	}

	public ServiceResponse reject(User admin, UUID id, String reason) {
		CatalogService service = find(id);
		service.latestVersion().reject(admin, reason);
		return ServiceResponse.latest(service);
	}

	public ServiceResponse setSuspended(UUID id, boolean suspended) {
		CatalogService service = find(id);
		service.setSuspended(suspended);
		return ServiceResponse.latest(service);
	}

	private CatalogService find(UUID id) {
		return services.findByUuid(id).orElseThrow(() -> ApiException.notFound("Serviço não encontrado."));
	}

	/** Um serviço de outra pessoa responde como inexistente, para não revelar que existe. */
	private CatalogService owned(User owner, UUID id) {
		CatalogService service = find(id);
		if (!service.isOwnedBy(owner)) {
			throw ApiException.notFound("Serviço não encontrado.");
		}
		return service;
	}

	private ServiceGroup group(UUID id) {
		return groups.findByUuid(id).orElseThrow(() -> ApiException.invalid("O grupo indicado não existe."));
	}

}
