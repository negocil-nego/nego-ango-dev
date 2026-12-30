package com.negocil.ango.dev.common.publisher;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.document.Document;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** O documento em que a empresa de um serviço autoriza esta conta a usá-lo. */
@Entity
@Table(name = "service_contracts")
public class ServiceContract extends ReviewedRequest {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "service_id")
	private CatalogService service;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "document_id")
	private Document document;

	protected ServiceContract() {
	}

	public ServiceContract(User owner, CatalogService service) {
		super(owner);
		this.service = service;
	}

	public void submit(Document document) {
		this.document = document;
		markSubmitted();
	}

	public CatalogService getService() {
		return service;
	}

	public Document getDocument() {
		return document;
	}

}
