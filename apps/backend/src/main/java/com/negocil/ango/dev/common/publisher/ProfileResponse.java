package com.negocil.ango.dev.common.publisher;

import com.negocil.ango.dev.common.document.DocumentResponse;
import java.time.Instant;
import java.util.UUID;

/** {@code accountEmail} é o email da conta, que pode ser diferente do indicado no formulário. */
public record ProfileResponse(UUID id, String accountEmail, PublisherKind kind, String name, String email, String phone,
		boolean commercial, DocumentResponse identityDocument, DocumentResponse taxDocument, ReviewStatus status,
		int revision, String rejectionReason, Instant submittedAt) {

	public static ProfileResponse of(PublisherProfile profile) {
		return new ProfileResponse(profile.getUuid(), profile.getOwner().getEmail(), profile.getKind(),
				profile.getName(), profile.getEmail(), profile.getPhone(), profile.isCommercial(),
				DocumentResponse.of(profile.getIdentityDocument()), DocumentResponse.of(profile.getTaxDocument()),
				profile.getStatus(), profile.getRevision(), profile.getRejectionReason(), profile.getSubmittedAt());
	}

}
