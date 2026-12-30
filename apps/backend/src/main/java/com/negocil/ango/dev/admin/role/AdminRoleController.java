package com.negocil.ango.dev.admin.role;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/roles")
class AdminRoleController {

	private final RoleManager roles;

	private final AuditLog audit;

	AdminRoleController(RoleManager roles, AuditLog audit) {
		this.roles = roles;
		this.audit = audit;
	}

	/** Quem gere utilizadores também precisa da lista, para escolher um cargo. */
	@GetMapping
	@Requires({ Permission.ROLES_VIEW, Permission.USERS_MANAGE })
	List<RoleRow> list() {
		return roles.list();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@Requires(Permission.ROLES_MANAGE)
	RoleRow create(@AuthenticationPrincipal User admin, @Valid @RequestBody RoleRequest request) {
		RoleRow role = roles.create(admin, request);
		audit.record(admin, AuditAction.ROLE_CREATED, role.name());
		return role;
	}

	@PutMapping("/{id}")
	@Requires(Permission.ROLES_MANAGE)
	RoleRow update(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody RoleRequest request) {
		RoleRow role = roles.update(admin, id, request);
		audit.record(admin, AuditAction.ROLE_UPDATED, role.name());
		return role;
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	@Requires(Permission.ROLES_MANAGE)
	void delete(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		audit.record(admin, AuditAction.ROLE_DELETED, roles.delete(admin, id));
	}

}
