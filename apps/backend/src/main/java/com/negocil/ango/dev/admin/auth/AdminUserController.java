package com.negocil.ango.dev.admin.auth;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.auth.UserResponse;
import com.negocil.ango.dev.common.core.PageResponse;
import jakarta.validation.Valid;
import java.util.EnumMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

	private final UserRepository users;

	private final AccountManager accounts;

	private final AuditLog audit;

	public AdminUserController(UserRepository users, AccountManager accounts, AuditLog audit) {
		this.users = users;
		this.accounts = accounts;
		this.audit = audit;
	}

	@GetMapping
	@Requires(Permission.USERS_VIEW)
	PageResponse<UserResponse> list(@RequestParam(defaultValue = "") String search,
			@RequestParam(defaultValue = "ALL") UserFilter filter,
			@RequestParam(defaultValue = "0") int page) {
		PageRequest pageable = PageRequest.of(Math.max(page, 0), 25, Sort.by("id").descending());
		return PageResponse.of(users.search(search, filter.roles(), filter.active(), pageable), UserResponse::of);
	}

	/** Quantas contas há em cada filtro, para mostrar nos separadores. */
	@GetMapping("/totals")
	@Requires(Permission.USERS_VIEW)
	Map<UserFilter, Long> totals() {
		Map<UserFilter, Long> totals = new EnumMap<>(UserFilter.class);
		for (UserFilter filter : UserFilter.values()) {
			totals.put(filter, users.countByRoleInAndActiveIn(filter.roles(), filter.active()));
		}
		return totals;
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	@Requires(Permission.USERS_MANAGE)
	NewAccount create(@AuthenticationPrincipal User admin, @Valid @RequestBody NewUserRequest request) {
		NewAccount account = accounts.create(admin, request);
		audit.record(admin, AuditAction.USER_CREATED, account.user().username() + ": " + roleName(account.user()));
		return account;
	}

	@PutMapping("/{id}")
	@Requires(Permission.USERS_MANAGE)
	UserResponse changeAccess(@PathVariable UUID id, @Valid @RequestBody AccessRequest request,
			@AuthenticationPrincipal User admin) {
		UserResponse user = accounts.changeAccess(admin, id, request);
		audit.record(admin, AuditAction.USER_ACCESS_CHANGED,
				"%s: %s, %s".formatted(user.username(), roleName(user), user.active() ? "activo" : "desactivado"));
		return user;
	}

	private static String roleName(UserResponse user) {
		return (user.adminRole() != null) ? user.adminRole().name() : "Cliente";
	}

}
