package com.negocil.ango.dev.auth;

import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.common.RateLimiter;
import com.negocil.ango.dev.config.AngoProperties;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

	/** Muitas pessoas podem partilhar um endereço, por isso o limite por endereço é mais largo. */
	private static final int ADDRESS_FACTOR = 10;

	private final UserRepository users;

	private final PasswordEncoder passwordEncoder;

	private final JwtEncoder jwtEncoder;

	private final RateLimiter rateLimiter;

	private final AngoProperties properties;

	/** Comparado quando a conta não existe, para a resposta demorar o mesmo. */
	private final String decoyHash;

	public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder,
			RateLimiter rateLimiter, AngoProperties properties) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.jwtEncoder = jwtEncoder;
		this.rateLimiter = rateLimiter;
		this.properties = properties;
		this.decoyHash = passwordEncoder.encode(UUID.randomUUID().toString());
	}

	public AuthController.Session register(AuthController.RegisterRequest request, String address) {
		rateLimiter.check("registo:" + address, properties.limits().loginPerMinute() * ADDRESS_FACTOR);
		Map<String, String> errors = new LinkedHashMap<>();
		if (users.existsByEmailIgnoreCase(request.email())) {
			errors.put("email", "Já existe uma conta com este email.");
		}
		if (users.existsByUsername(request.username())) {
			errors.put("username", "Este nome de utilizador já está ocupado.");
		}
		if (!errors.isEmpty()) {
			throw ApiException.invalid(errors);
		}
		User user = users.save(new User(UUID.randomUUID(), request.name().strip(), request.username(),
				request.email().toLowerCase(Locale.ROOT), request.phone(), passwordEncoder.encode(request.password()),
				Role.CLIENT));
		return session(user);
	}

	public AuthController.Session login(AuthController.LoginRequest request, String address) {
		int limit = properties.limits().loginPerMinute();
		rateLimiter.check("entrada:" + address, limit * ADDRESS_FACTOR);
		rateLimiter.check("entrada:" + request.email().toLowerCase(Locale.ROOT), limit);

		User user = users.findByEmailIgnoreCase(request.email()).orElse(null);
		String hash = (user != null && user.getPasswordHash() != null) ? user.getPasswordHash() : decoyHash;
		boolean matches = passwordEncoder.matches(request.password(), hash);
		if (!matches || user == null || user.getPasswordHash() == null || !user.isActive()) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Email ou senha incorrectos.");
		}
		return session(user);
	}

	private AuthController.Session session(User user) {
		Instant now = Instant.now();
		Instant expiresAt = now.plus(properties.jwt().ttl());
		JwtClaimsSet claims = JwtClaimsSet.builder()
			.subject(user.getUuid().toString())
			.issuedAt(now)
			.expiresAt(expiresAt)
			.build();
		String token = jwtEncoder
			.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
			.getTokenValue();
		return new AuthController.Session(token, expiresAt, UserResponse.of(user));
	}

}
