package com.negocil.ango.dev.common.auth;

import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Collection;
import java.util.EnumSet;
import java.util.HashSet;
import java.util.Set;

/** Um cargo do painel de administração: um nome e o que deixa fazer. */
@Entity
@Table(name = "admin_roles")
public class AdminRole extends BaseEntity {

	private String name;

	private String description;

	/** O cargo criado pela migração. Tem tudo, mesmo as permissões que ainda não existem, e não se altera. */
	private boolean fullAccess;

	@ElementCollection(fetch = FetchType.EAGER)
	@CollectionTable(name = "admin_role_permissions", joinColumns = @JoinColumn(name = "role_id"))
	@Enumerated(EnumType.STRING)
	@Column(name = "permission")
	private Set<Permission> permissions = new HashSet<>();

	private Instant createdAt = Instant.now();

	protected AdminRole() {
	}

	public AdminRole(String name, String description, Collection<Permission> permissions) {
		update(name, description, permissions);
	}

	public void update(String name, String description, Collection<Permission> permissions) {
		this.name = name;
		this.description = description;
		Set<Permission> complete = new HashSet<>(permissions);
		permissions.stream().map(Permission::needs).filter((needed) -> needed != null).forEach(complete::add);
		this.permissions.retainAll(complete);
		this.permissions.addAll(complete);
	}

	/** Verdadeiro se este cargo não deixa fazer nada que o outro não deixe. */
	public boolean isWithin(AdminRole other) {
		return other.fullAccess || (!fullAccess && other.getPermissions().containsAll(getPermissions()));
	}

	public String getName() {
		return name;
	}

	public String getDescription() {
		return description;
	}

	public boolean isFullAccess() {
		return fullAccess;
	}

	public Set<Permission> getPermissions() {
		return fullAccess ? EnumSet.allOf(Permission.class) : Set.copyOf(permissions);
	}

}
