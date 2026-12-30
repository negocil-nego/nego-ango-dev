package com.negocil.ango.dev.common.auth;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User extends UserAccess {

	private String name;

	private String username;

	private String email;

	private String phone;

	private String logo;

	private String passwordHash;

	private String firebaseUid;

	private Instant createdAt = Instant.now();

	protected User() {
	}

	/** Uma conta nova é de cliente. O {@link #changeAccess} dá-lhe um cargo. */
	public User(UUID uuid, String name, String username, String email, String phone, String passwordHash) {
		super(uuid);
		this.name = name;
		this.username = username;
		this.email = email;
		this.phone = phone;
		this.passwordHash = passwordHash;
	}

	/** Uma conta criada no Firebase. A senha, se houver, fica lá. */
	public static User fromFirebase(String firebaseUid, String name, String username, String email) {
		User user = new User(UUID.randomUUID(), name, username, email, null, null);
		user.firebaseUid = firebaseUid;
		return user;
	}

	/** A partir daqui a conta entra pelo Firebase, e a senha antiga deixa de servir. */
	public void linkFirebase(String firebaseUid) {
		this.firebaseUid = firebaseUid;
		this.passwordHash = null;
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

	public Instant getCreatedAt() {
		return createdAt;
	}

}
