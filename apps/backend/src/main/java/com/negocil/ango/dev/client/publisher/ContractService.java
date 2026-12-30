package com.negocil.ango.dev.client.publisher;

import com.negocil.ango.dev.client.document.DocumentUploads;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.publisher.ContractResponse;
import com.negocil.ango.dev.common.publisher.ServiceContract;
import com.negocil.ango.dev.common.publisher.ServiceContractRepository;
import java.util.Collection;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** As autorizações para usar serviços, e que serviços ainda estão em modo de teste. */
@Service
@Transactional
public class ContractService {

	private final ServiceContractRepository contracts;

	private final CatalogServiceRepository services;

	private final DocumentUploads documents;

	ContractService(ServiceContractRepository contracts, CatalogServiceRepository services, DocumentUploads documents) {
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

}
