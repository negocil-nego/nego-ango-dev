package com.negocil.ango.dev.common.auth;

import com.negocil.ango.dev.common.core.BaseEntity;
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

	private String firebaseUid;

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

	/** Uma conta criada no Firebase. A senha, se houver, fica lá. */
	public static User fromFirebase(String firebaseUid, String name, String username, String email) {
		User user = new User(UUID.randomUUID(), name, username, email, null, null, Role.CLIENT);
		user.firebaseUid = firebaseUid;
		return user;
	}

	/** A partir daqui a conta entra pelo Firebase, e a senha antiga deixa de servir. */
	public void linkFirebase(String firebaseUid) {
		this.firebaseUid = firebaseUid;
		this.passwordHash = null;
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
