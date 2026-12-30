package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.core.ApiException;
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

	/** Código do serviço para as integrações, como "ZAP_SATELITE". */
	private String value;

	@JdbcTypeCode(SqlTypes.JSON)
	private List<FormDefinition> forms;

	protected ServiceVersion() {
	}

	ServiceVersion(CatalogService service, int number, ServiceRequest content) {
		this.service = service;
		this.number = number;
		edit(content);
	}

	final void edit(ServiceRequest content) {
		reopen();
		name = content.name().strip();
		logo = content.logo();
		value = content.value();
		forms = content.forms();
	}

	public void submit() {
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

	public String getValue() {
		return value;
	}

	public List<FormDefinition> getForms() {
		return forms;
	}

}
