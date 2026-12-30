package com.negocil.ango.dev.common.auth;

import com.negocil.ango.dev.common.core.BaseEntity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import java.util.UUID;

/** A parte da conta que diz onde pode entrar: o perfil, o cargo e se está activa. */
@MappedSuperclass
public abstract class UserAccess extends BaseEntity {

	@Enumerated(EnumType.STRING)
	private Role role = Role.CLIENT;

	/** Só os administradores têm cargo. É lido com a conta, porque cada pedido precisa das permissões. */
	@ManyToOne(fetch = FetchType.EAGER)
	@JoinColumn(name = "admin_role_id")
	private AdminRole adminRole;

	private boolean active = true;

	protected UserAccess() {
	}

	protected UserAccess(UUID uuid) {
		super(uuid);
	}

	/** Com um cargo, a conta é de administração. Sem cargo, é de cliente. */
	public void changeAccess(AdminRole adminRole, boolean active) {
		this.role = (adminRole != null) ? Role.ADMIN : Role.CLIENT;
		this.adminRole = adminRole;
		this.active = active;
	}

	public Role getRole() {
		return role;
	}

	public AdminRole getAdminRole() {
		return adminRole;
	}

	public boolean can(Permission permission) {
		return adminRole != null && adminRole.getPermissions().contains(permission);
	}

	public boolean isActive() {
		return active;
	}

}
