package com.negocil.ango.dev.admin.publisher;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.publisher.ContractResponse;
import com.negocil.ango.dev.common.publisher.ServiceContract;
import com.negocil.ango.dev.common.publisher.ServiceContractRepository;
import com.negocil.ango.dev.common.publisher.ReviewStatus;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** A resposta do administrador aos contratos enviados pelos clientes. */
@Service
@Transactional
public class ContractReview {

	private final ServiceContractRepository contracts;

	ContractReview(ServiceContractRepository contracts) {
		this.contracts = contracts;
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
