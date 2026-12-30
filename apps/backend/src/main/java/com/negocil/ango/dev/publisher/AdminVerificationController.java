package com.negocil.ango.dev.publisher;

import com.negocil.ango.dev.audit.AuditAction;
import com.negocil.ango.dev.audit.AuditLog;
import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** O administrador vê os documentos e responde. Leva a revisão que viu, para não aprovar outra. */
@RestController
@RequestMapping("/api/admin")
class AdminVerificationController {

	private final ProfileService profiles;

	private final ContractService contracts;

	private final AuditLog audit;

	AdminVerificationController(ProfileService profiles, ContractService contracts, AuditLog audit) {
		this.profiles = profiles;
		this.contracts = contracts;
		this.audit = audit;
	}

	record Approval(int revision) {
	}

	record Rejection(int revision, @NotBlank @Size(max = 500) String reason) {
	}

	@GetMapping("/contracts")
	PageResponse<ContractResponse> contracts(@RequestParam(defaultValue = "IN_REVIEW") ReviewStatus status,
			@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(contracts.list(status, oldestFirst(page)), Function.identity());
	}

	@PostMapping("/contracts/{id}/approve")
	ContractResponse approveContract(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@RequestBody Approval request) {
		return recorded(admin, AuditAction.CONTRACT_APPROVED, contracts.approve(admin, id, request.revision()));
	}

	@PostMapping("/contracts/{id}/reject")
	ContractResponse rejectContract(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody Rejection request) {
		return recorded(admin, AuditAction.CONTRACT_REJECTED,
				contracts.reject(admin, id, request.revision(), request.reason().strip()));
	}

	private ContractResponse recorded(User admin, AuditAction action, ContractResponse contract) {
		String target = contract.serviceName() + ", " + contract.ownerEmail();
		audit.record(admin, action, target.substring(0, Math.min(target.length(), 200)));
		return contract;
	}

	@GetMapping("/profiles")
	PageResponse<ProfileResponse> profiles(@RequestParam(defaultValue = "IN_REVIEW") ReviewStatus status,
			@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(profiles.list(status, oldestFirst(page)), Function.identity());
	}

	@PostMapping("/profiles/{id}/approve")
	ProfileResponse approveProfile(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@RequestBody Approval request) {
		return recorded(admin, AuditAction.PROFILE_APPROVED, profiles.approve(admin, id, request.revision()));
	}

	@PostMapping("/profiles/{id}/reject")
	ProfileResponse rejectProfile(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody Rejection request) {
		return recorded(admin, AuditAction.PROFILE_REJECTED,
				profiles.reject(admin, id, request.revision(), request.reason().strip()));
	}

	private ProfileResponse recorded(User admin, AuditAction action, ProfileResponse profile) {
		audit.record(admin, action, profile.name());
		return profile;
	}

	private PageRequest oldestFirst(int page) {
		return PageRequest.of(Math.max(page, 0), 20, Sort.by("submittedAt"));
	}

}
