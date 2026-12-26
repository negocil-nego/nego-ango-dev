package com.negocil.ango.dev.project;

import com.negocil.ango.dev.common.BaseEntity;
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

	private String apiKey;

	private String passwordHash;

	private Instant createdAt = Instant.now();

	private Instant revokedAt;

	protected ApiCredential() {
	}

	ApiCredential(Project project, String name, String apiKey, String passwordHash) {
		this.project = project;
		this.name = name;
		this.apiKey = apiKey;
		this.passwordHash = passwordHash;
	}

	void revoke() {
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
