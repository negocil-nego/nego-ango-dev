package com.negocil.ango.dev.publisher;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.catalog.CatalogService;
import com.negocil.ango.dev.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.document.DocumentService;
import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** As autorizações para usar serviços, e que serviços ainda estão em modo de teste. */
@Service
@Transactional
public class ContractService {

	private final ServiceContractRepository contracts;

	private final CatalogServiceRepository services;

	private final DocumentService documents;

	ContractService(ServiceContractRepository contracts, CatalogServiceRepository services, DocumentService documents) {
		this.contracts = contracts;
		this.services = services;
		this.documents = documents;
	}

	/** Destes serviços, os que esta conta pode usar a sério. Os outros estão em modo de teste. */
	@Transactional(readOnly = true)
	public Set<UUID> authorized(User owner, Collection<UUID> serviceIds) {
		return contracts.filterAuthorized(owner, serviceIds);
	}

	@Transactional(readOnly = true)
	List<ContractResponse> ownedBy(User owner) {
		return contracts.findByOwner(owner).stream().map(ContractResponse::of).toList();
	}

	ContractResponse submit(User owner, UUID serviceId, UUID documentId) {
		CatalogService service = services.findByUuid(serviceId)
			.filter((found) -> found.getApprovedVersion() != null)
			.orElseThrow(() -> ApiException.notFound("Serviço não encontrado."));
		ServiceContract contract = contracts.findByOwnerAndService(owner, service)
			.orElseGet(() -> new ServiceContract(owner, service));
		contract.submit(documents.owned(owner, documentId));
		return ContractResponse.of(contracts.save(contract));
	}

	@Transactional(readOnly = true)
	Page<ContractResponse> list(ReviewStatus status, Pageable page) {
		return contracts.findByStatus(status, page).map(ContractResponse::of);
	}

	ContractResponse approve(User admin, UUID id, int revision) {
		ServiceContract contract = get(id);
		contract.approve(admin, revision);
		return ContractResponse.of(contract);
	}

	ContractResponse reject(User admin, UUID id, int revision, String reason) {
		ServiceContract contract = get(id);
		contract.reject(admin, revision, reason);
		return ContractResponse.of(contract);
	}

	private ServiceContract get(UUID id) {
		return contracts.findByUuid(id).orElseThrow(() -> ApiException.notFound("Pedido não encontrado."));
	}

}
