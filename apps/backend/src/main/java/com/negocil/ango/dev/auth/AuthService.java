package com.negocil.ango.dev.auth;

import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.common.RateLimiter;
import com.negocil.ango.dev.config.AngoProperties;
import java.time.Instant;
import java.util.Locale;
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

	private final FirebaseTokenVerifier firebaseTokens;

	/** Comparado quando a conta não existe, para a resposta demorar o mesmo. */
	private final String decoyHash;

	public AuthService(UserRepository users, PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder,
			RateLimiter rateLimiter, AngoProperties properties, FirebaseTokenVerifier firebaseTokens) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.jwtEncoder = jwtEncoder;
		this.rateLimiter = rateLimiter;
		this.properties = properties;
		this.firebaseTokens = firebaseTokens;
		this.decoyHash = passwordEncoder.encode(UUID.randomUUID().toString());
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

	public AuthController.Session firebase(AuthController.FirebaseRequest request, String address) {
		rateLimiter.check("firebase:" + address, properties.limits().loginPerMinute() * ADDRESS_FACTOR);
		FirebaseTokenVerifier.FirebaseAccount account = firebaseTokens.verify(request.idToken());
		User user = users.findByFirebaseUid(account.id())
			.orElseGet(() -> users.findByEmailIgnoreCase(account.email())
				.map((existing) -> link(existing, account))
				.orElseGet(() -> create(account)));
		requireActive(user);
		return session(user);
	}

	private void requireActive(User user) {
		if (!user.isActive()) {
			throw new ApiException(HttpStatus.FORBIDDEN, "Esta conta está desactivada.");
		}
	}

	/** Junta uma conta antiga à do Firebase. É seguro porque o Firebase confirmou que o email é da pessoa. */
	private User link(User user, FirebaseTokenVerifier.FirebaseAccount account) {
		requireActive(user);
		if (user.getRole() == Role.ADMIN) {
			// O painel de administração entra com a senha do backend, que ficaria apagada.
			throw ApiException.conflict("Esta conta é de administração e entra com a senha do painel.");
		}
		user.linkFirebase(account.id());
		return users.save(user);
	}

	private User create(FirebaseTokenVerifier.FirebaseAccount account) {
		String email = account.email().toLowerCase(Locale.ROOT);
		String username = freeUsername(email);
		String name = (account.name() != null && !account.name().isBlank()) ? account.name().strip() : username;
		return users.save(User.fromFirebase(account.id(), name.substring(0, Math.min(name.length(), 120)), username, email));
	}

	/** O início do email, só com os caracteres aceites. Se já estiver ocupado, junta um sufixo. */
	private String freeUsername(String email) {
		String base = email.substring(0, email.indexOf('@')).replaceAll("[^a-z0-9._-]", "");
		base = base.substring(0, Math.min(base.length(), 50));
		if (base.length() >= 3 && !users.existsByUsername(base)) {
			return base;
		}
		return (base.isEmpty() ? "conta" : base) + "-" + UUID.randomUUID().toString().substring(0, 8);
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
