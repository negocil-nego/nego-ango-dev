package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import java.time.Instant;

/**
 * O estado de aprovação de uma versão, e as passagens permitidas entre estados.
 * É pública porque o Hibernate chama os seus métodos por reflexão.
 */
@MappedSuperclass
public abstract class ReviewedEntity extends BaseEntity {

	@Enumerated(EnumType.STRING)
	private VersionStatus status = VersionStatus.DRAFT;

	private String rejectionReason;

	private Instant submittedAt;

	private Instant reviewedAt;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "reviewed_by")
	private User reviewedBy;

	/** Volta a rascunho. Só se altera o que não está em análise nem aprovado. */
	protected final void reopen() {
		if (status == VersionStatus.IN_REVIEW) {
			throw ApiException.conflict("O serviço está em análise e não pode ser alterado.");
		}
		if (status == VersionStatus.APPROVED) {
			throw new IllegalStateException("Uma versão aprovada não pode ser alterada.");
		}
		status = VersionStatus.DRAFT;
	}

	/** Confirma que se pode enviar. A versão verifica o conteúdo antes de chamar o {@link #markSubmitted}. */
	protected void requireSubmittable() {
		if (status != VersionStatus.DRAFT && status != VersionStatus.REJECTED) {
			throw ApiException.conflict("Não há alterações para enviar para aprovação.");
		}
	}

	protected void markSubmitted() {
		status = VersionStatus.IN_REVIEW;
		submittedAt = Instant.now();
		rejectionReason = null;
	}

	public void approve(User reviewer) {
		review(reviewer, VersionStatus.APPROVED);
	}

	public void reject(User reviewer, String reason) {
		review(reviewer, VersionStatus.REJECTED);
		rejectionReason = reason;
	}

	private void review(User reviewer, VersionStatus result) {
		if (status != VersionStatus.IN_REVIEW) {
			throw ApiException.conflict("Este serviço já não está em análise.");
		}
		status = result;
		reviewedAt = Instant.now();
		reviewedBy = reviewer;
	}

	/** Os serviços da plataforma não passam por análise. */
	public void approveDirectly() {
		status = VersionStatus.APPROVED;
		reviewedAt = Instant.now();
	}

	public VersionStatus getStatus() {
		return status;
	}

	public String getRejectionReason() {
		return rejectionReason;
	}

	public Instant getSubmittedAt() {
		return submittedAt;
	}

}
