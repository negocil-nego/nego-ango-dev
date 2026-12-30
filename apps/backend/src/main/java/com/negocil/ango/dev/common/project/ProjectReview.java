package com.negocil.ango.dev.common.project;

import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.Instant;

/** A aprovação de um projecto. Enquanto não estiver aprovado, todos os seus serviços ficam em modo de teste. */
@Embeddable
public class ProjectReview {

	@Enumerated(EnumType.STRING)
	@Column(name = "review_status")
	private ProjectStatus status = ProjectStatus.DRAFT;

	@Column(name = "review_reason")
	private String reason;

	@Column(name = "review_submitted_at")
	private Instant submittedAt;

	private Instant reviewedAt;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "reviewed_by")
	private User reviewedBy;

	/** Chamado em cada publicação. Um projecto já aprovado continua aprovado, e os de administradores não esperam. */
	void submit(User owner) {
		if (owner.getRole() == Role.ADMIN) {
			status = ProjectStatus.APPROVED;
			reason = null;
		}
		else if (status == ProjectStatus.DRAFT || status == ProjectStatus.REJECTED) {
			status = ProjectStatus.IN_REVIEW;
			submittedAt = Instant.now();
			reason = null;
			reviewedAt = null;
			reviewedBy = null;
		}
	}

	/** Também serve para mudar de ideias depois de uma recusa. */
	public void approve(User admin) {
		answer(admin, ProjectStatus.APPROVED, null);
	}

	/** Também serve para retirar uma aprovação já dada. */
	public void reject(User admin, String reason) {
		answer(admin, ProjectStatus.REJECTED, reason);
	}

	private void answer(User admin, ProjectStatus result, String reason) {
		if (status == ProjectStatus.DRAFT) {
			throw ApiException.conflict("Este projecto ainda não foi publicado.");
		}
		if (status == result) {
			throw ApiException.conflict("Este projecto já tem esta resposta. Recarregue a página.");
		}
		this.status = result;
		this.reason = reason;
		this.reviewedAt = Instant.now();
		this.reviewedBy = admin;
	}

	public boolean isApproved() {
		return status == ProjectStatus.APPROVED;
	}

	public ProjectStatus getStatus() {
		return status;
	}

	public String getReason() {
		return reason;
	}

	public Instant getSubmittedAt() {
		return submittedAt;
	}

	public Instant getReviewedAt() {
		return reviewedAt;
	}

	public User getReviewedBy() {
		return reviewedBy;
	}

}
