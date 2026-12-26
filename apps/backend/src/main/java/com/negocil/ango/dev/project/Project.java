package com.negocil.ango.dev.project;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.common.BaseEntity;
import com.negocil.ango.dev.common.Tokens;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "projects")
public class Project extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id")
	private User owner;

	private String name;

	private String description;

	private String webhookUrl;

	private String webhookSecret = newWebhookSecret();

	@JdbcTypeCode(SqlTypes.JSON)
	private FlowGraph draft = FlowGraph.empty();

	private int draftRevision;

	private Instant createdAt = Instant.now();

	private Instant deletedAt;

	protected Project() {
	}

	public Project(User owner, String name, String description) {
		this.owner = owner;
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

	public Instant getCreatedAt() {
		return createdAt;
	}

}
