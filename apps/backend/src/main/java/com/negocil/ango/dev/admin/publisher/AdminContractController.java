package com.negocil.ango.dev.admin.publisher;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.PageResponse;
import com.negocil.ango.dev.common.publisher.ContractResponse;
import com.negocil.ango.dev.common.publisher.ReviewStatus;
import jakarta.validation.Valid;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** O administrador vê os contratos enviados e responde. */
@RestController
@RequestMapping("/api/admin/contracts")
class AdminContractController {

	private final ContractReview contracts;

	private final AuditLog audit;

	AdminContractController(ContractReview contracts, AuditLog audit) {
		this.contracts = contracts;
		this.audit = audit;
	}

	@GetMapping
	@Requires(Permission.DOCUMENTS_VIEW)
	PageResponse<ContractResponse> contracts(@RequestParam(defaultValue = "IN_REVIEW") ReviewStatus status,
			@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(contracts.list(status, ReviewAnswer.oldestFirst(page)), Function.identity());
	}

	@PostMapping("/{id}/approve")
	@Requires(Permission.DOCUMENTS_MANAGE)
	ContractResponse approveContract(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@RequestBody ReviewAnswer.Approval request) {
		return recorded(admin, AuditAction.CONTRACT_APPROVED, contracts.approve(admin, id, request.revision()));
	}

	@PostMapping("/{id}/reject")
	@Requires(Permission.DOCUMENTS_MANAGE)
	ContractResponse rejectContract(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody ReviewAnswer.Rejection request) {
		return recorded(admin, AuditAction.CONTRACT_REJECTED,
				contracts.reject(admin, id, request.revision(), request.reason().strip()));
	}

	private ContractResponse recorded(User admin, AuditAction action, ContractResponse contract) {
		String target = contract.serviceName() + ", " + contract.ownerEmail();
		audit.record(admin, action, target.substring(0, Math.min(target.length(), 200)));
		return contract;
	}

}
