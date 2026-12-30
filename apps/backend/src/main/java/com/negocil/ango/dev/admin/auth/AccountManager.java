package com.negocil.ango.dev.admin.auth;

import com.negocil.ango.dev.admin.role.RoleManager;
import com.negocil.ango.dev.common.auth.AdminRole;
import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.auth.UserResponse;
import com.negocil.ango.dev.common.auth.Usernames;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.core.Tokens;
import java.util.Locale;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Cria contas do painel e muda o cargo ou o acesso das que existem. */
@Service
@Transactional
class AccountManager {

	private final UserRepository users;

	private final RoleManager roles;

	private final Usernames usernames;

	private final PasswordEncoder passwordEncoder;

	AccountManager(UserRepository users, RoleManager roles, Usernames usernames, PasswordEncoder passwordEncoder) {
		this.users = users;
		this.roles = roles;
		this.usernames = usernames;
		this.passwordEncoder = passwordEncoder;
	}

	/** A senha é criada aqui e só aparece nesta resposta, porque na base de dados fica cifrada. */
	NewAccount create(User admin, NewUserRequest request) {
		AdminRole role = roles.assignable(admin, request.adminRoleId());
		String email = request.email().strip().toLowerCase(Locale.ROOT);
		if (users.findByEmailIgnoreCase(email).isPresent()) {
			throw ApiException.conflict("Já existe uma conta com este email.");
		}
		String password = Tokens.shortCode();
		String phone = (request.phone() == null || request.phone().isBlank()) ? null : request.phone().strip();
		User user = new User(UUID.randomUUID(), request.name().strip(), usernames.fromEmail(email), email, phone,
				passwordEncoder.encode(password));
		user.changeAccess(role, true);
		return new NewAccount(UserResponse.of(users.save(user)), password);
	}

	UserResponse changeAccess(User admin, UUID id, AccessRequest request) {
		if (admin.getUuid().equals(id)) {
			// Evita que o último administrador se bloqueie a si próprio.
			throw ApiException.conflict("Não pode alterar o seu próprio acesso.");
		}
		User user = users.findByUuid(id).orElseThrow(() -> ApiException.notFound("Utilizador não encontrado."));
		RoleManager.requireWithin(admin, user.getAdminRole());
		user.changeAccess(chosenRole(admin, request), request.active());
		return UserResponse.of(user);
	}

	private AdminRole chosenRole(User admin, AccessRequest request) {
		if (request.role() == Role.CLIENT) {
			return null;
		}
		if (request.adminRoleId() == null) {
			throw ApiException.invalid("Escolha o cargo deste administrador.");
		}
		return roles.assignable(admin, request.adminRoleId());
	}

}
