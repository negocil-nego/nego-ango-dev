package com.negocil.ango.dev.common.auth;

import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.core.RateLimiter;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/** A entrada com a senha guardada no backend. A do Firebase está na pasta client. */
@Service
public class AuthService {

	/** Muitas pessoas podem partilhar um endereço, por isso o limite por endereço é mais largo. */
	private static final int ADDRESS_FACTOR = 10;

	private final UserRepository users;

	private final PasswordEncoder passwordEncoder;

	private final SessionTokens sessions;

	private final RateLimiter rateLimiter;

	private final AngoProperties properties;

	/** Comparado quando a conta não existe, para a resposta demorar o mesmo. */
	private final String decoyHash;

	public AuthService(UserRepository users, PasswordEncoder passwordEncoder, SessionTokens sessions,
			RateLimiter rateLimiter, AngoProperties properties) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.sessions = sessions;
		this.rateLimiter = rateLimiter;
		this.properties = properties;
		this.decoyHash = passwordEncoder.encode(UUID.randomUUID().toString());
	}

	public Session login(AuthController.LoginRequest request, String address) {
		int limit = properties.limits().loginPerMinute();
		rateLimiter.check("entrada:" + address, limit * ADDRESS_FACTOR);
		rateLimiter.check("entrada:" + request.email().toLowerCase(Locale.ROOT), limit);

		User user = users.findByEmailIgnoreCase(request.email()).orElse(null);
		String hash = (user != null && user.getPasswordHash() != null) ? user.getPasswordHash() : decoyHash;
		boolean matches = passwordEncoder.matches(request.password(), hash);
		if (!matches || user == null || user.getPasswordHash() == null || !user.isActive()) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Email ou senha incorrectos.");
		}
		return sessions.create(user);
	}

}
