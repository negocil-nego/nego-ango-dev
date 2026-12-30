package com.negocil.ango.dev.common.auth;

import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;

/** O cargo de um utilizador e o que ele pode fazer. É com isto que o web-admin decide que menus mostra. */
public record AdminRoleResponse(UUID id, String name, boolean fullAccess, Set<Permission> permissions) {

	public static AdminRoleResponse of(AdminRole role) {
		return (role == null) ? null : new AdminRoleResponse(role.getUuid(), role.getName(), role.isFullAccess(),
				new TreeSet<>(role.getPermissions()));
	}

}
