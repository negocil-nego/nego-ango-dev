package com.negocil.ango.dev.admin.auth;

import com.negocil.ango.dev.common.auth.Role;
import java.util.List;

/** Os separadores da página de utilizadores. */
enum UserFilter {

	ALL(List.of(Role.values()), List.of(true, false)),

	CLIENT(List.of(Role.CLIENT), List.of(true, false)),

	ADMIN(List.of(Role.ADMIN), List.of(true, false)),

	INACTIVE(List.of(Role.values()), List.of(false));

	private final List<Role> roles;

	private final List<Boolean> active;

	UserFilter(List<Role> roles, List<Boolean> active) {
		this.roles = roles;
		this.active = active;
	}

	List<Role> roles() {
		return roles;
	}

	List<Boolean> active() {
		return active;
	}

}
