package com.negocil.ango.dev.catalog;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Conteúdo de um serviço num dado momento. Uma versão aprovada nunca volta a mudar. */
@Entity
@Table(name = "service_versions")
public class ServiceVersion extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "service_id")
	private CatalogService service;

	private int number;

	@Enumerated(EnumType.STRING)
	private VersionStatus status = VersionStatus.DRAFT;

	private String name;

	private String logo;

	@JdbcTypeCode(SqlTypes.JSON)
	private List<FormDefinition> forms;

	private String rejectionReason;

	private Instant submittedAt;

	private Instant reviewedAt;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "reviewed_by")
	private User reviewedBy;

	protected ServiceVersion() {
	}

	ServiceVersion(CatalogService service, int number, String name, String logo, List<FormDefinition> forms) {
		this.service = service;
		this.number = number;
		edit(name, logo, forms);
	}

	final void edit(String name, String logo, List<FormDefinition> forms) {
		if (status == VersionStatus.IN_REVIEW) {
			throw ApiException.conflict("O serviço está em análise e não pode ser alterado.");
		}
		if (status == VersionStatus.APPROVED) {
			throw new IllegalStateException("Uma versão aprovada não pode ser alterada.");
		}
		this.name = name;
		this.logo = logo;
		this.forms = forms;
		this.status = VersionStatus.DRAFT;
	}

	void submit() {
		if (status != VersionStatus.DRAFT && status != VersionStatus.REJECTED) {
			throw ApiException.conflict("Não há alterações para enviar para aprovação.");
		}
		if (forms.isEmpty() || forms.stream().anyMatch((form) -> form.fields().isEmpty())) {
			throw ApiException.invalid("O serviço precisa de um formulário, e cada formulário de um campo.");
		}
		status = VersionStatus.IN_REVIEW;
		submittedAt = Instant.now();
		rejectionReason = null;
	}

	void approve(User reviewer) {
		review(reviewer, VersionStatus.APPROVED);
	}

	void reject(User reviewer, String reason) {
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
	void approveDirectly() {
		status = VersionStatus.APPROVED;
		reviewedAt = Instant.now();
	}

	public CatalogService getService() {
		return service;
	}

	public int getNumber() {
		return number;
	}

	public VersionStatus getStatus() {
		return status;
	}

	public String getName() {
		return name;
	}

	public String getLogo() {
		return logo;
	}

	public List<FormDefinition> getForms() {
		return forms;
	}

	public String getRejectionReason() {
		return rejectionReason;
	}

	public Instant getSubmittedAt() {
		return submittedAt;
	}

}
