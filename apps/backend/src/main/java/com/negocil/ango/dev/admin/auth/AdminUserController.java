package com.negocil.ango.dev.admin.auth;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.auth.UserResponse;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.core.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

	private final UserRepository users;

	private final AuditLog audit;

	public AdminUserController(UserRepository users, AuditLog audit) {
		this.users = users;
		this.audit = audit;
	}

	public record AccessRequest(@NotNull Role role, boolean active) {
	}

	@GetMapping
	PageResponse<UserResponse> list(@RequestParam(defaultValue = "") String search,
			@RequestParam(defaultValue = "0") int page) {
		PageRequest pageable = PageRequest.of(Math.max(page, 0), 25, Sort.by("id").descending());
		return PageResponse.of(users.search(search, pageable), UserResponse::of);
	}

	@PutMapping("/{id}")
	UserResponse changeAccess(@PathVariable UUID id, @Valid @RequestBody AccessRequest request,
			@AuthenticationPrincipal User admin) {
		if (admin.getUuid().equals(id)) {
			// Evita que o último administrador se bloqueie a si próprio.
			throw ApiException.conflict("Não pode alterar o seu próprio acesso.");
		}
		User user = users.findByUuid(id).orElseThrow(() -> ApiException.notFound("Utilizador não encontrado."));
		user.changeAccess(request.role(), request.active());
		UserResponse response = UserResponse.of(users.save(user));
		audit.record(admin, AuditAction.USER_ACCESS_CHANGED,
				"%s: %s, %s".formatted(user.getUsername(), request.role(), request.active() ? "activo" : "desactivado"));
		return response;
	}

}
