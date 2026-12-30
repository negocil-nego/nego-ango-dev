package com.negocil.ango.dev.publisher;

import com.negocil.ango.dev.document.DocumentResponse;
import java.time.Instant;
import java.util.UUID;

public record ContractResponse(UUID id, UUID serviceId, String serviceName, String ownerName, String ownerEmail,
		DocumentResponse document, ReviewStatus status, int revision, String rejectionReason, Instant submittedAt) {

	static ContractResponse of(ServiceContract contract) {
		return new ContractResponse(contract.getUuid(), contract.getService().getUuid(),
				contract.getService().getApprovedVersion().getName(), contract.getOwner().getName(),
				contract.getOwner().getEmail(), DocumentResponse.of(contract.getDocument()), contract.getStatus(),
				contract.getRevision(), contract.getRejectionReason(), contract.getSubmittedAt());
	}

}
