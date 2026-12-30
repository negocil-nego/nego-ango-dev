package com.negocil.ango.dev.admin.audit;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "audit_entries")
public class AuditEntry extends BaseEntity {

	@ManyToOne(optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private AuditAction action;

	@Column(nullable = false)
	private String target;

	@Column(nullable = false)
	private Instant createdAt = Instant.now();

	protected AuditEntry() {
	}

	AuditEntry(User user, AuditAction action, String target) {
		this.user = user;
		this.action = action;
		this.target = target;
	}

	public User getUser() {
		return user;
	}

	public AuditAction getAction() {
		return action;
	}

	public String getTarget() {
		return target;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
