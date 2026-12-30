package com.negocil.ango.dev.common.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = "Contas")
public class AuthController {

	private final AuthService auth;

	public AuthController(AuthService auth) {
		this.auth = auth;
	}

	public record LoginRequest(@NotBlank @Size(max = 200) String email, @NotBlank @Size(max = 72) String password) {
	}

	@PostMapping("/api/auth/login")
	@Operation(summary = "Entrar com a senha guardada no backend: administradores e contas antigas")
	Session login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
		return auth.login(request, http.getRemoteAddr());
	}

	@GetMapping("/api/me")
	UserResponse me(@AuthenticationPrincipal User user) {
		return UserResponse.of(user);
	}

}
