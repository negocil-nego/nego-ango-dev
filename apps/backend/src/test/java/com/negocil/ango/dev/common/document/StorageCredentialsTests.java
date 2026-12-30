package com.negocil.ango.dev.common.document;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIOException;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jwt.SignedJWT;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPublicKey;
import java.util.Base64;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.MediaType;
import org.springframework.mock.http.client.MockClientHttpRequest;
import org.springframework.test.web.client.ExpectedCount;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.json.JsonMapper;

/** O pedido do token, com uma chave criada só para o teste. */
class StorageCredentialsTests {

	private static final String TOKEN_URI = "https://oauth2.googleapis.com/token";

	private final RestClient.Builder builder = RestClient.builder();

	private final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

	@TempDir
	private Path folder;

	@Test
	void signsTheRequestAndReusesTheToken() throws Exception {
		KeyPair pair = KeyPairGenerator.getInstance("RSA").generateKeyPair();
		server.expect(ExpectedCount.once(), requestTo(TOKEN_URI)).andExpect((request) -> {
			String body = ((MockClientHttpRequest) request).getBodyAsString();
			String assertion = UriComponentsBuilder.fromUriString("?" + body).build().getQueryParams().getFirst("assertion");
			assertThat(body).contains("grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer");
			assertSigned(assertion, (RSAPublicKey) pair.getPublic());
		}).andRespond(withSuccess("{\"access_token\":\"abc\",\"expires_in\":3599}", MediaType.APPLICATION_JSON));

		StorageCredentials credentials = new StorageCredentials(builder, keyFile(pair));
		assertThat(credentials.token()).isEqualTo("abc");
		assertThat(credentials.token()).isEqualTo("abc");
		server.verify();
	}

	@Test
	void aBrokenFileIsNotShownInTheError() throws IOException {
		Path file = Files.writeString(folder.resolve("chave.json"), "{\"private_key\":\"segredo\"}");
		assertThatIOException().isThrownBy(() -> new StorageCredentials(builder, file.toString()).token())
			.withMessageNotContaining("segredo")
			.withNoCause();
	}

	private static void assertSigned(String assertion, RSAPublicKey key) {
		try {
			SignedJWT jwt = SignedJWT.parse(assertion);
			assertThat(jwt.verify(new RSASSAVerifier(key))).isTrue();
			assertThat(jwt.getJWTClaimsSet().getIssuer()).isEqualTo("conta@example.com");
			assertThat(jwt.getJWTClaimsSet().getAudience()).containsExactly(TOKEN_URI);
			assertThat(jwt.getJWTClaimsSet().getStringClaim("scope")).endsWith("devstorage.read_write");
		}
		catch (java.text.ParseException | com.nimbusds.jose.JOSEException ex) {
			throw new AssertionError(ex);
		}
	}

	private String keyFile(KeyPair pair) throws IOException {
		String pem = "-----BEGIN PRIVATE KEY-----\n"
				+ Base64.getMimeEncoder().encodeToString(pair.getPrivate().getEncoded()) + "\n-----END PRIVATE KEY-----\n";
		String json = JsonMapper.shared()
			.writeValueAsString(Map.of("client_email", "conta@example.com", "token_uri", TOKEN_URI, "private_key", pem));
		return Files.writeString(folder.resolve("chave.json"), json).toString();
	}

}
