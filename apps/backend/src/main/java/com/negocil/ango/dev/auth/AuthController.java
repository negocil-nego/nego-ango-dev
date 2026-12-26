package com.negocil.ango.dev.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = "Contas")
public class AuthController {

	private final AuthService auth;

	public AuthController(AuthService auth) {
		this.auth = auth;
	}

	public record RegisterRequest(@NotBlank @Size(max = 120) String name,
			@NotBlank @Pattern(regexp = "[a-z0-9._-]{3,60}",
					message = "use 3 a 60 letras minúsculas, números, ponto, hífen ou _") String username,
			@NotBlank @Email @Size(max = 200) String email, @Size(max = 30) String phone,
			// O BCrypt só considera os primeiros 72 bytes.
			@NotBlank @Size(min = 10, max = 72) String password) {
	}

	public record LoginRequest(@NotBlank @Size(max = 200) String email, @NotBlank @Size(max = 72) String password) {
	}

	public record Session(String token, Instant expiresAt, UserResponse user) {
	}

	@PostMapping("/api/auth/register")
	@ResponseStatus(HttpStatus.CREATED)
	@Operation(summary = "Criar uma conta de cliente")
	Session register(@Valid @RequestBody RegisterRequest request, HttpServletRequest http) {
		return auth.register(request, http.getRemoteAddr());
	}

	@PostMapping("/api/auth/login")
	@Operation(summary = "Entrar e obter o token")
	Session login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
		return auth.login(request, http.getRemoteAddr());
	}

	@GetMapping("/api/me")
	UserResponse me(@AuthenticationPrincipal User user) {
		return UserResponse.of(user);
	}

}
