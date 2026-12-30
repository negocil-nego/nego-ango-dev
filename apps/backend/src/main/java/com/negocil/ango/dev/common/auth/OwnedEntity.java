package com.negocil.ango.dev.common.auth;

import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import java.time.Instant;
import java.util.UUID;

/** O que tem dono e data de criação: projectos e serviços. */
@MappedSuperclass
public abstract class OwnedEntity extends BaseEntity {

	/** Vazio quando pertence à plataforma. */
	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_id")
	private User owner;

	private Instant createdAt = Instant.now();

	protected OwnedEntity() {
	}

	protected OwnedEntity(User owner) {
		this.owner = owner;
	}

	protected OwnedEntity(UUID uuid, User owner) {
		super(uuid);
		this.owner = owner;
	}

	public boolean isOwnedBy(User user) {
		return owner != null && owner.getId().equals(user.getId());
	}

	public User getOwner() {
		return owner;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
