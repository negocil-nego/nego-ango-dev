package com.negocil.ango.dev.client.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.negocil.ango.dev.common.core.ApiException;
import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

/** Assina tokens com uma chave própria, no lugar da chave da Google, e altera um campo de cada vez. */
class FirebaseTokenVerifierTests {

	private final RSAKey key = newKey();

	private final FirebaseTokenVerifier verifier = verifier();

	private static RSAKey newKey() {
		try {
			return new RSAKeyGenerator(2048).generate();
		}
		catch (JOSEException ex) {
			throw new IllegalStateException(ex);
		}
	}

	private FirebaseTokenVerifier verifier() {
		try {
			return new FirebaseTokenVerifier(NimbusJwtDecoder.withPublicKey(key.toRSAPublicKey()).build(), "projecto");
		}
		catch (JOSEException ex) {
			throw new IllegalStateException(ex);
		}
	}

	private static String token(RSAKey signingKey, Consumer<JWTClaimsSet.Builder> change) throws JOSEException {
		JWTClaimsSet.Builder claims = new JWTClaimsSet.Builder().issuer("https://securetoken.google.com/projecto")
			.audience("projecto")
			.subject("uid-1")
			.issueTime(new Date())
			.expirationTime(Date.from(Instant.now().plusSeconds(3600)))
			.claim("email", "ana@example.com")
			.claim("email_verified", true)
			.claim("name", "Ana")
			.claim("firebase", Map.of("sign_in_provider", "google.com"));
		change.accept(claims);
		SignedJWT jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256), claims.build());
		jwt.sign(new RSASSASigner(signingKey));
		return jwt.serialize();
	}

	private void assertRejected(String token) {
		assertThatExceptionOfType(ApiException.class).isThrownBy(() -> verifier.verify(token))
			.satisfies((ex) -> assertThat(ex.getStatus()).isEqualTo(HttpStatus.UNAUTHORIZED));
	}

	@Test
	void acceptsTokensFromThisProject() throws JOSEException {
		assertThat(verifier.verify(token(key, (claims) -> {
		}))).isEqualTo(new FirebaseTokenVerifier.FirebaseAccount("uid-1", "ana@example.com", "Ana"));
		assertThat(verifier.verify(token(key, (claims) -> claims.claim("name", null)
			.claim("firebase", Map.of("sign_in_provider", "password")))).name()).isNull();
	}

	@Test
	void rejectsEverythingElse() throws JOSEException {
		assertRejected("isto-nao-e-um-token");
		assertRejected(token(newKey(), (claims) -> {
		}));
		assertRejected(token(key, (claims) -> claims.issuer("https://securetoken.google.com/outro")));
		assertRejected(token(key, (claims) -> claims.audience("outro")));
		assertRejected(token(key, (claims) -> claims.expirationTime(Date.from(Instant.now().minusSeconds(600)))));
		assertRejected(token(key, (claims) -> claims.claim("email_verified", false)));
		assertRejected(token(key, (claims) -> claims.claim("firebase", Map.of("sign_in_provider", "anonymous"))));
		assertRejected(token(key, (claims) -> claims.claim("firebase", null)));
	}

}
