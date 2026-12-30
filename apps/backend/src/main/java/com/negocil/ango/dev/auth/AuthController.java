package com.negocil.ango.dev.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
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

	/** O token que o Firebase entrega ao browser depois de a pessoa entrar ou criar conta. */
	public record FirebaseRequest(@NotBlank @Size(max = 4096) String idToken) {
	}

	public record Session(String token, Instant expiresAt, UserResponse user) {
	}

	@PostMapping("/api/auth/login")
	@Operation(summary = "Entrar com a senha guardada no backend: administradores e contas antigas")
	Session login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
		return auth.login(request, http.getRemoteAddr());
	}

	@PostMapping("/api/auth/firebase")
	@Operation(summary = "Entrar com o Firebase, criando a conta na primeira vez")
	Session firebase(@Valid @RequestBody FirebaseRequest request, HttpServletRequest http) {
		return auth.firebase(request, http.getRemoteAddr());
	}

	@GetMapping("/api/me")
	UserResponse me(@AuthenticationPrincipal User user) {
		return UserResponse.of(user);
	}

}
