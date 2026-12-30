package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.client.project.CredentialService.NewCredential;
import java.time.Instant;
import java.util.UUID;

/** A senha só vem preenchida quando acaba de ser criada ou trocada. */
public record CredentialResponse(UUID id, String name, String apiKey, String apiPassword, Instant createdAt,
		Instant revokedAt) {

	static CredentialResponse of(NewCredential created) {
		return of(created.credential(), created.apiPassword());
	}

	static CredentialResponse of(ApiCredential credential, String apiPassword) {
		return new CredentialResponse(credential.getUuid(), credential.getName(), credential.getApiKey(),
				apiPassword, credential.getCreatedAt(), credential.getRevokedAt());
	}

}
