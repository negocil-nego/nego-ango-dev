package com.negocil.ango.dev.common.project;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.time.Instant;
import java.util.UUID;

/** O que os SDKs usam para chegar a um projecto: o projectId, que não é o uuid do projecto, e o backend. */
@Embeddable
public class SdkAccess {

	@Column(name = "sdk_id")
	private UUID id = UUID.randomUUID();

	@Column(name = "sdk_id_disabled_at")
	private Instant disabledAt;

	/** Vazio quando o projecto usa o backend da plataforma. */
	private String baseUrl;

	public void rotate() {
		id = UUID.randomUUID();
	}

	public void disable() {
		if (disabledAt == null) {
			disabledAt = Instant.now();
		}
	}

	public void enable() {
		disabledAt = null;
	}

	public boolean accepts(UUID projectId) {
		return isEnabled() && id.equals(projectId);
	}

	public void changeBaseUrl(String baseUrl) {
		this.baseUrl = baseUrl;
	}

	public String getBaseUrl() {
		return baseUrl;
	}

	public UUID getId() {
		return id;
	}

	public boolean isEnabled() {
		return disabledAt == null;
	}

}
