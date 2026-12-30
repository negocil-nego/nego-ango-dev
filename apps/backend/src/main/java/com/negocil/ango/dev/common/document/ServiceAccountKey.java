package com.negocil.ango.dev.common.document;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** A chave da conta de serviço. Serve para assinar o pedido de um token, e nunca sai do servidor. */
record ServiceAccountKey(String email, String tokenUri, PrivateKey key) {

	static ServiceAccountKey read(Path file) throws IOException {
		try {
			JsonNode json = JsonMapper.shared().readTree(Files.readString(file));
			String pem = json.path("private_key").asString().replaceAll("-----[A-Z ]+-----|\\s", "");
			PrivateKey key = KeyFactory.getInstance("RSA")
				.generatePrivate(new PKCS8EncodedKeySpec(Base64.getDecoder().decode(pem)));
			return new ServiceAccountKey(json.path("client_email").asString(), json.path("token_uri").asString(), key);
		}
		catch (JacksonException | GeneralSecurityException | IllegalArgumentException ex) {
			// Sem a causa, para o conteúdo do ficheiro não aparecer no registo.
			throw new IOException("O ficheiro da conta de serviço não é válido.");
		}
	}

	/** O pedido assinado que a Google troca por um token. */
	String sign(String scope, Instant now) throws IOException {
		SignedJWT jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256),
				new JWTClaimsSet.Builder().issuer(email)
					.audience(tokenUri)
					.claim("scope", scope)
					.issueTime(Date.from(now))
					.expirationTime(Date.from(now.plusSeconds(3600)))
					.build());
		try {
			jwt.sign(new RSASSASigner(key));
		}
		catch (JOSEException ex) {
			throw new IOException("Não foi possível assinar o pedido de acesso.", ex);
		}
		return jwt.serialize();
	}

	/** Um record mostraria os campos todos se fosse escrito no registo. */
	@Override
	public String toString() {
		return "ServiceAccountKey";
	}

}
