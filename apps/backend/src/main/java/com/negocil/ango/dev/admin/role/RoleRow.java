package com.negocil.ango.dev.admin.role;

import com.negocil.ango.dev.common.auth.AdminRole;
import com.negocil.ango.dev.common.auth.Permission;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

/** Um cargo na página de cargos. {@code users} é o número de contas que o têm. */
record RoleRow(UUID id, String name, String description, boolean fullAccess, Set<Permission> permissions,
		long users) {

	static RoleRow of(AdminRole role, long users) {
		return new RoleRow(role.getUuid(), role.getName(), role.getDescription(), role.isFullAccess(),
				new TreeSet<>(role.getPermissions()), users);
	}

}
