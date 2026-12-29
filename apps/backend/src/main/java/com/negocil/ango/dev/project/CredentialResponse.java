package com.negocil.ango.dev.project;

import java.time.Instant;
import java.util.UUID;

/** A senha só vem preenchida na resposta à criação. */
public record CredentialResponse(UUID id, String name, String apiKey, String apiPassword, Instant createdAt,
		Instant revokedAt) {

	static CredentialResponse of(ApiCredential credential, String apiPassword) {
		return new CredentialResponse(credential.getUuid(), credential.getName(), credential.getApiKey(),
				apiPassword, credential.getCreatedAt(), credential.getRevokedAt());
	}

}
