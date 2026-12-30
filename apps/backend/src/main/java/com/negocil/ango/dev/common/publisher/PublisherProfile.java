package com.negocil.ango.dev.common.publisher;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.document.Document;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Quem publica: uma pessoa ou uma empresa, com os documentos que o provam. */
@Entity
@Table(name = "publisher_profiles")
public class PublisherProfile extends ReviewedRequest {

	@Enumerated(EnumType.STRING)
	private PublisherKind kind;

	private String name;

	private String email;

	private String phone;

	/** Uma empresa tem sempre actividade comercial. */
	private boolean commercial;

	/** O BI de uma pessoa ou o alvará comercial de uma empresa. */
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "identity_document_id")
	private Document identityDocument;

	/** A conformidade de dívida na AGT. Vazio numa pessoa sem actividade comercial. */
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "tax_document_id")
	private Document taxDocument;

	protected PublisherProfile() {
	}

	public PublisherProfile(User owner) {
		super(owner);
	}

	public void submit(ProfileRequest request, Document identityDocument, Document taxDocument) {
		this.kind = request.kind();
		this.name = request.name().strip();
		this.email = request.email().strip();
		this.phone = request.phone().strip();
		this.commercial = request.needsTaxDocument();
		this.identityDocument = identityDocument;
		this.taxDocument = taxDocument;
		markSubmitted();
	}

	public PublisherKind getKind() {
		return kind;
	}

	public String getName() {
		return name;
	}

	public String getEmail() {
		return email;
	}

	public String getPhone() {
		return phone;
	}

	public boolean isCommercial() {
		return commercial;
	}

	public Document getIdentityDocument() {
		return identityDocument;
	}

	public Document getTaxDocument() {
		return taxDocument;
	}

}
