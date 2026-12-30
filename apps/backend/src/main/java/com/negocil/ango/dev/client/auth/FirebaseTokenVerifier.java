package com.negocil.ango.dev.client.auth;

import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

/**
 * Confirma que um token veio do Firebase, deste projecto e de um email confirmado. Só precisa das
 * chaves públicas da Google: a chave privada da conta de serviço não é usada.
 */
@Component
public class FirebaseTokenVerifier {

	private static final String PUBLIC_KEYS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

	private static final Set<Object> PROVIDERS = Set.of("google.com", "password");

	private final NimbusJwtDecoder decoder;

	@Autowired
	public FirebaseTokenVerifier(AngoProperties properties) {
		// As chaves só são pedidas à Google no primeiro token e ficam em cache.
		this(NimbusJwtDecoder.withJwkSetUri(PUBLIC_KEYS).build(), properties.firebase().projectId());
	}

	FirebaseTokenVerifier(NimbusJwtDecoder decoder, String projectId) {
		decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
				JwtValidators.createDefaultWithIssuer("https://securetoken.google.com/" + projectId),
				new JwtClaimValidator<List<String>>(JwtClaimNames.AUD,
						(audience) -> audience != null && audience.contains(projectId)),
				new JwtClaimValidator<String>(JwtClaimNames.SUB, (subject) -> subject != null && !subject.isBlank()),
				new JwtClaimValidator<Boolean>("email_verified", Boolean.TRUE::equals),
				// Se um dia o Firebase aceitar outras formas de entrar, elas não passam por aqui.
				new JwtClaimValidator<Map<String, Object>>("firebase",
						(firebase) -> firebase != null && PROVIDERS.contains(firebase.get("sign_in_provider")))));
		this.decoder = decoder;
	}

	public record FirebaseAccount(String id, String email, String name) {
	}

	public FirebaseAccount verify(String token) {
		try {
			Jwt jwt = decoder.decode(token);
			return new FirebaseAccount(jwt.getSubject(), jwt.getClaimAsString("email"), jwt.getClaimAsString("name"));
		}
		catch (BadJwtException ex) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Não foi possível confirmar a sua conta. Tente novamente.");
		}
		catch (JwtException ex) {
			// O token pode estar bom: o que falhou foi ler as chaves públicas.
			throw new ApiException(HttpStatus.BAD_GATEWAY, "O Firebase não está a responder. Tente novamente.");
		}
	}

}
