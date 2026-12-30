package com.negocil.ango.dev.client.publisher;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.publisher.ContractResponse;
import com.negocil.ango.dev.common.publisher.ProfileRequest;
import com.negocil.ango.dev.common.publisher.ProfileResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/client")
class PublisherController {

	private final ProfileService profiles;

	private final ContractService contracts;

	PublisherController(ProfileService profiles, ContractService contracts) {
		this.profiles = profiles;
		this.contracts = contracts;
	}

	record ContractRequest(@NotNull UUID documentId) {
	}

	/** Responde 204 a quem ainda não preencheu os dados. */
	@GetMapping("/profile")
	ResponseEntity<ProfileResponse> profile(@AuthenticationPrincipal User user) {
		return profiles.find(user).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
	}

	@PutMapping("/profile")
	ProfileResponse submitProfile(@AuthenticationPrincipal User user, @Valid @RequestBody ProfileRequest request) {
		return profiles.submit(user, request);
	}

	@GetMapping("/contracts")
	List<ContractResponse> contracts(@AuthenticationPrincipal User user) {
		return contracts.ownedBy(user);
	}

	@PutMapping("/contracts/{serviceId}")
	ContractResponse submitContract(@AuthenticationPrincipal User user, @PathVariable UUID serviceId,
			@Valid @RequestBody ContractRequest request) {
		return contracts.submit(user, serviceId, request.documentId());
	}

}
