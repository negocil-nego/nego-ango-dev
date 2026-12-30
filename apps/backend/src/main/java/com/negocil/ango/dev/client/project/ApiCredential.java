package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.core.BaseEntity;
import com.negocil.ango.dev.common.core.Tokens;
import com.negocil.ango.dev.common.project.Project;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

/** Chave e senha usadas pelos SDKs. A senha só existe em claro no momento em que é criada. */
@Entity
@Table(name = "api_credentials")
public class ApiCredential extends BaseEntity {

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "project_id")
	private Project project;

	private String name;

	private String apiKey = newApiKey();

	private String passwordHash;

	private Instant createdAt = Instant.now();

	/** Preenchida enquanto a credencial estiver desactivada. */
	private Instant revokedAt;

	protected ApiCredential() {
	}

	ApiCredential(Project project, String name, String passwordHash) {
		this.project = project;
		this.name = name;
		this.passwordHash = passwordHash;
	}

	private static String newApiKey() {
		return Tokens.random("ak_", 18);
	}

	void rotateApiKey() {
		apiKey = newApiKey();
	}

	void changePassword(String passwordHash) {
		this.passwordHash = passwordHash;
	}

	void enable() {
		revokedAt = null;
	}

	void disable() {
		if (revokedAt == null) {
			revokedAt = Instant.now();
		}
	}

	public Project getProject() {
		return project;
	}

	public String getName() {
		return name;
	}

	public String getApiKey() {
		return apiKey;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

	public Instant getRevokedAt() {
		return revokedAt;
	}

}
