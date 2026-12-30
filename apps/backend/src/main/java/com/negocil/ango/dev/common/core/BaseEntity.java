package com.negocil.ango.dev.common.core;

import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import java.util.UUID;

/** O id numérico fica dentro do backend; para fora só sai o uuid. */
@MappedSuperclass
public abstract class BaseEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, updatable = false, unique = true)
	private UUID uuid = UUID.randomUUID();

	protected BaseEntity() {
	}

	protected BaseEntity(UUID uuid) {
		this.uuid = uuid;
	}

	public Long getId() {
		return id;
	}

	public UUID getUuid() {
		return uuid;
	}

}
