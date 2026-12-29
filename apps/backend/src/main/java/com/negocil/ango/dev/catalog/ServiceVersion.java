package com.negocil.ango.dev.catalog;

import com.negocil.ango.dev.common.ApiException;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Conteúdo de um serviço num dado momento. Uma versão aprovada nunca volta a mudar. */
@Entity
@Table(name = "service_versions")
public class ServiceVersion extends ReviewedEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "service_id")
	private CatalogService service;

	private int number;

	private String name;

	private String logo;

	@JdbcTypeCode(SqlTypes.JSON)
	private List<FormDefinition> forms;

	protected ServiceVersion() {
	}

	ServiceVersion(CatalogService service, int number, String name, String logo, List<FormDefinition> forms) {
		this.service = service;
		this.number = number;
		edit(name, logo, forms);
	}

	final void edit(String name, String logo, List<FormDefinition> forms) {
		reopen();
		this.name = name;
		this.logo = logo;
		this.forms = forms;
	}

	void submit() {
		requireSubmittable();
		if (forms.isEmpty() || forms.stream().anyMatch((form) -> form.fields().isEmpty())) {
			throw ApiException.invalid("O serviço precisa de um formulário, e cada formulário de um campo.");
		}
		markSubmitted();
	}

	public CatalogService getService() {
		return service;
	}

	public int getNumber() {
		return number;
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

}
