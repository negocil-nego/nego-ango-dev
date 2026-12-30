package com.negocil.ango.dev.common.publisher;

import com.negocil.ango.dev.common.auth.OwnedEntity;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import java.time.Instant;

/** O que um utilizador envia e um administrador aprova ou recusa. Cada envio volta a pôr o pedido em análise. */
@MappedSuperclass
public abstract class ReviewedRequest extends OwnedEntity {

	@Enumerated(EnumType.STRING)
	private ReviewStatus status = ReviewStatus.IN_REVIEW;

	/** Conta os envios, para o administrador não responder a um documento que entretanto mudou. */
	private int revision;

	private String rejectionReason;

	private Instant submittedAt;

	private Instant reviewedAt;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "reviewed_by")
	private User reviewedBy;

	protected ReviewedRequest() {
	}

	protected ReviewedRequest(User owner) {
		super(owner);
	}

	protected final void markSubmitted() {
		status = ReviewStatus.IN_REVIEW;
		revision++;
		submittedAt = Instant.now();
		rejectionReason = null;
		reviewedAt = null;
		reviewedBy = null;
	}

	public void approve(User admin, int seenRevision) {
		if (status != ReviewStatus.IN_REVIEW) {
			throw ApiException.conflict("Este pedido já não está em análise.");
		}
		review(admin, seenRevision, ReviewStatus.APPROVED, null);
	}

	/** Também serve para retirar uma aprovação já dada, por exemplo quando um contrato acaba. */
	public void reject(User admin, int seenRevision, String reason) {
		if (status == ReviewStatus.REJECTED) {
			throw ApiException.conflict("Este pedido já foi recusado.");
		}
		review(admin, seenRevision, ReviewStatus.REJECTED, reason);
	}

	private void review(User admin, int seenRevision, ReviewStatus result, String reason) {
		if (seenRevision != revision) {
			throw ApiException.conflict("O utilizador enviou outros documentos entretanto. Recarregue a página.");
		}
		status = result;
		rejectionReason = reason;
		reviewedAt = Instant.now();
		reviewedBy = admin;
	}

	public ReviewStatus getStatus() {
		return status;
	}

	public int getRevision() {
		return revision;
	}

	public String getRejectionReason() {
		return rejectionReason;
	}

	public Instant getSubmittedAt() {
		return submittedAt;
	}

}
