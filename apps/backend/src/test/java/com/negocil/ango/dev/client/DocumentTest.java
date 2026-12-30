package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import com.negocil.ango.dev.client.auth.FirebaseTokenVerifier;
import com.negocil.ango.dev.common.ApiTest;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.JsonNode;

/** Passos dos testes que enviam documentos. Os ficheiros são inventados. */
abstract class DocumentTest extends ApiTest {

	/** O Firebase não é chamado nos testes. A confirmação do token está no FirebaseTokenVerifierTests. */
	@MockitoBean
	FirebaseTokenVerifier firebaseTokens;

	static final byte[] PDF = "%PDF-1.4 documento de teste".getBytes(StandardCharsets.UTF_8);

	JsonNode upload(String token, String name, byte[] content, int expectedStatus) {
		MvcTestResult result = mvc.post()
			.uri("/api/client/documents")
			.multipart()
			.file(new MockMultipartFile("file", name, "application/octet-stream", content))
			.header("Authorization", "Bearer " + token)
			.exchange();
		String body = new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8);
		assertThat(result.getResponse().getStatus()).as(body).isEqualTo(expectedStatus);
		return jsonMapper.readTree(body);
	}

	MvcTestResult download(String token, String url) {
		return mvc.get().uri("/api" + url).header("Authorization", "Bearer " + token).exchange();
	}

	Object newDocument(String token) {
		return upload(token, "documento.pdf", PDF, 201).get("id");
	}

	Map<String, Object> company(String token) {
		return new HashMap<>(Map.of("kind", "COMPANY", "name", "Empresa Inventada", "email", "geral@example.com",
				"phone", "923 000 000", "commercial", true, "identityDocumentId", newDocument(token), "taxDocumentId", newDocument(token)));
	}

	JsonNode submitProfile(String token) {
		return call(HttpMethod.PUT, "/api/client/profile", token, company(token), 200);
	}

	JsonNode submitContract(String token, JsonNode service) {
		return call(HttpMethod.PUT, "/api/client/contracts/" + service.get("id").asString(), token,
				Map.of("documentId", newDocument(token)), 200);
	}

	JsonNode approve(String list, JsonNode request, int expectedStatus) {
		return call(HttpMethod.POST, "/api/admin/" + list + "/" + request.get("id").asString() + "/approve",
				adminToken(), Map.of("revision", request.get("revision")), expectedStatus);
	}

	JsonNode reject(String list, JsonNode request, String reason) {
		return call(HttpMethod.POST, "/api/admin/" + list + "/" + request.get("id").asString() + "/reject",
				adminToken(), Map.of("revision", request.get("revision"), "reason", reason), 200);
	}

}
