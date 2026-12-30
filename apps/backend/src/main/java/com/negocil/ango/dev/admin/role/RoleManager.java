package com.negocil.ango.dev.admin.role;

import com.negocil.ango.dev.common.auth.AdminRole;
import com.negocil.ango.dev.common.auth.AdminRoleRepository;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * As regras dos cargos. Ninguém dá, altera ou retira um cargo que possa mais do que o seu, para não ganhar acesso.
 */
@Service
@Transactional
public class RoleManager {

	private final AdminRoleRepository roles;

	private final UserRepository users;

	RoleManager(AdminRoleRepository roles, UserRepository users) {
		this.roles = roles;
		this.users = users;
	}

	@Transactional(readOnly = true)
	List<RoleRow> list() {
		return roles.findAllByOrderByFullAccessDescNameAsc()
			.stream()
			.map((role) -> RoleRow.of(role, users.countByAdminRole(role)))
			.toList();
	}

	RoleRow create(User admin, RoleRequest request) {
		checkName(request, null);
		AdminRole role = new AdminRole(request.cleanName(), request.cleanDescription(), request.permissions());
		requireWithin(admin, role);
		return RoleRow.of(roles.save(role), 0);
	}

	RoleRow update(User admin, UUID id, RoleRequest request) {
		AdminRole role = editable(admin, id);
		checkName(request, role);
		role.update(request.cleanName(), request.cleanDescription(), request.permissions());
		requireWithin(admin, role);
		return RoleRow.of(role, users.countByAdminRole(role));
	}

	/** Devolve o nome, para o registo de auditoria. */
	String delete(User admin, UUID id) {
		AdminRole role = editable(admin, id);
		if (users.countByAdminRole(role) > 0) {
			throw ApiException.conflict("Ainda há utilizadores com este cargo. Dê-lhes outro primeiro.");
		}
		roles.delete(role);
		return role.getName();
	}

	/** Um cargo que esta pessoa pode dar a outra. */
	@Transactional(readOnly = true)
	public AdminRole assignable(User admin, UUID id) {
		AdminRole role = get(id);
		requireWithin(admin, role);
		return role;
	}

	/** O cargo é nulo quando a conta é de cliente. */
	public static void requireWithin(User admin, AdminRole role) {
		if (role != null && !role.isWithin(admin.getAdminRole())) {
			throw new ApiException(HttpStatus.FORBIDDEN, "Este cargo tem permissões que o seu não tem.");
		}
	}

	private AdminRole editable(User admin, UUID id) {
		AdminRole role = get(id);
		if (role.isFullAccess()) {
			throw ApiException.conflict("O cargo de acesso total não se altera nem se elimina.");
		}
		if (role.getId().equals(admin.getAdminRole().getId())) {
			throw ApiException.conflict("Não pode alterar o seu próprio cargo.");
		}
		requireWithin(admin, role);
		return role;
	}

	private void checkName(RoleRequest request, AdminRole current) {
		roles.findByNameIgnoreCase(request.cleanName()).filter((other) -> other != current).ifPresent((other) -> {
			throw ApiException.conflict("Já existe um cargo com este nome.");
		});
	}

	private AdminRole get(UUID id) {
		return roles.findByUuid(id).orElseThrow(() -> ApiException.notFound("Cargo não encontrado."));
	}

}
