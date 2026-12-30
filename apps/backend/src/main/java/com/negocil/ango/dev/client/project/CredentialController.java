package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/client/projects/{id}/credentials")
public class CredentialController {

	private final CredentialService credentials;

	public CredentialController(CredentialService credentials) {
		this.credentials = credentials;
	}

	public record CredentialRequest(@NotBlank @Size(max = 120) String name) {
	}

	@GetMapping
	List<CredentialResponse> list(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return credentials.list(user, id)
			.stream()
			.map((credential) -> CredentialResponse.of(credential, null))
			.toList();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	CredentialResponse create(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@Valid @RequestBody CredentialRequest request) {
		return CredentialResponse.of(credentials.create(user, id, request.name()));
	}

	@PostMapping("/{credentialId}/rotate-key")
	CredentialResponse rotateKey(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@PathVariable UUID credentialId) {
		return CredentialResponse.of(credentials.rotateKey(user, id, credentialId), null);
	}

	@PostMapping("/{credentialId}/rotate-password")
	CredentialResponse rotatePassword(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@PathVariable UUID credentialId) {
		return CredentialResponse.of(credentials.rotatePassword(user, id, credentialId));
	}

	@PostMapping("/{credentialId}/disable")
	CredentialResponse disable(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@PathVariable UUID credentialId) {
		return CredentialResponse.of(credentials.disable(user, id, credentialId), null);
	}

	@PostMapping("/{credentialId}/enable")
	CredentialResponse enable(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@PathVariable UUID credentialId) {
		return CredentialResponse.of(credentials.enable(user, id, credentialId), null);
	}

}
