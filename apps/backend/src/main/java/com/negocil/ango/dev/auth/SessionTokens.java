package com.negocil.ango.dev.auth;

import com.negocil.ango.dev.config.AngoProperties;
import java.time.Instant;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;

/** Cria o token JWT com que cada pedido prova quem é o utilizador. */
@Component
class SessionTokens {

	private final JwtEncoder jwtEncoder;

	private final AngoProperties properties;

	SessionTokens(JwtEncoder jwtEncoder, AngoProperties properties) {
		this.jwtEncoder = jwtEncoder;
		this.properties = properties;
	}

	AuthController.Session create(User user) {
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
