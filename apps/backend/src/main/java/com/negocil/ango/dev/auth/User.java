package com.negocil.ango.dev.auth;

import com.negocil.ango.dev.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User extends BaseEntity {

	private String name;

	private String username;

	private String email;

	private String phone;

	private String logo;

	private String passwordHash;

	@Enumerated(EnumType.STRING)
	private Role role;

	private boolean active = true;

	private Instant createdAt = Instant.now();

	protected User() {
	}

	public User(UUID uuid, String name, String username, String email, String phone, String passwordHash, Role role) {
		super(uuid);
		this.name = name;
		this.username = username;
		this.email = email;
		this.phone = phone;
		this.passwordHash = passwordHash;
		this.role = role;
	}

	public void changeAccess(Role role, boolean active) {
		this.role = role;
		this.active = active;
	}

	public String getName() {
		return name;
	}

	public String getUsername() {
		return username;
	}

	public String getEmail() {
		return email;
	}

	public String getPhone() {
		return phone;
	}

	public String getPasswordHash() {
		return passwordHash;
	}

	public Role getRole() {
		return role;
	}

	public boolean isActive() {
		return active;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
