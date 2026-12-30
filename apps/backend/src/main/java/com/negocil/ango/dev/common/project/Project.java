package com.negocil.ango.dev.common.project;

import com.negocil.ango.dev.common.auth.OwnedEntity;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.core.Tokens;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "projects")
public class Project extends OwnedEntity {

	private String name;

	private String description;

	private String webhookUrl;

	private String webhookSecret = newWebhookSecret();

	@JdbcTypeCode(SqlTypes.JSON)
	private FlowGraph draft = FlowGraph.empty();

	private int draftRevision;

	private SdkAccess sdk = new SdkAccess();

	private ProjectReview review = new ProjectReview();

	private Instant deletedAt;

	protected Project() {
	}

	public Project(User owner, String name, String description) {
		super(owner);
		this.name = name;
		this.description = description;
	}

	public void update(String name, String description, String webhookUrl) {
		this.name = name;
		this.description = description;
		this.webhookUrl = webhookUrl;
	}

	/** Recusa gravar por cima de alterações feitas noutra janela. */
	public void saveDraft(FlowGraph graph, int revision) {
		if (revision != draftRevision) {
			throw ApiException.conflict("O fluxo foi alterado noutra janela. Recarregue a página.");
		}
		draft = graph;
		draftRevision++;
	}

	/** Uma versão nova foi publicada: se faltar a aprovação, o projecto entra em análise. */
	public void submitForReview() {
		review.submit(getOwner());
	}

	public void renewWebhookSecret() {
		webhookSecret = newWebhookSecret();
	}

	/** O registo fica, para as submissões antigas continuarem consultáveis na base de dados. */
	public void delete() {
		deletedAt = Instant.now();
	}

	private static String newWebhookSecret() {
		return Tokens.random("whsec_", 32);
	}

	public String getName() {
		return name;
	}

	public String getDescription() {
		return description;
	}

	public String getWebhookUrl() {
		return webhookUrl;
	}

	public String getWebhookSecret() {
		return webhookSecret;
	}

	public FlowGraph getDraft() {
		return draft;
	}

	public int getDraftRevision() {
		return draftRevision;
	}

	public ProjectReview getReview() {
		return review;
	}

	public SdkAccess getSdk() {
		return sdk;
	}

}
