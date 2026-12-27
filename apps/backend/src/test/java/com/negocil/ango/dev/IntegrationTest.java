package com.negocil.ango.dev;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import com.negocil.ango.dev.auth.FirebaseTokenVerifier;
import com.negocil.ango.dev.auth.FirebaseTokenVerifier.FirebaseAccount;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Base dos testes: chama a API como uma aplicação cliente e confirma o estado HTTP. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestcontainersConfig.class)
abstract class IntegrationTest {

	@Autowired
	private MockMvcTester mvc;

	@Autowired
	private JsonMapper jsonMapper;

	/** O Firebase não é chamado nos testes. A confirmação do token está no FirebaseTokenVerifierTests. */
	@MockitoBean
	private FirebaseTokenVerifier firebaseTokens;

	JsonNode call(HttpMethod method, String path, String token, Object body, int expectedStatus) {
		return call(method, path, (token != null) ? Map.of("Authorization", "Bearer " + token) : Map.of(), body,
				expectedStatus);
	}

	JsonNode call(HttpMethod method, String path, Map<String, String> headers, Object body, int expectedStatus) {
		MockMvcTester.MockMvcRequestBuilder request = mvc.method(method).uri(path);
		headers.forEach(request::header);
		if (body != null) {
			request.contentType(MediaType.APPLICATION_JSON).content(jsonMapper.writeValueAsString(body));
		}
		MvcTestResult result = request.exchange();
		String content = new String(result.getResponse().getContentAsByteArray(),
				java.nio.charset.StandardCharsets.UTF_8);
		assertThat(result.getResponse().getStatus()).as("%s %s: %s", method, path, content).isEqualTo(expectedStatus);
		return content.isEmpty() ? null : jsonMapper.readTree(content);
	}

	String adminToken() {
		return call(HttpMethod.POST, "/api/auth/login", (String) null,
				Map.of("email", "yango.owner.seed@example.com", "password", "senha-do-admin-de-teste"), 200)
			.get("token")
			.asString();
	}

	String newClientToken() {
		String username = "cliente-" + UUID.randomUUID().toString().substring(0, 8);
		return signIn(new FirebaseAccount(username, username + "@example.com", "Cliente"), 200).get("token").asString();
	}

	/** Entra como se o Firebase tivesse confirmado esta conta. */
	JsonNode signIn(FirebaseAccount account, int expectedStatus) {
		given(firebaseTokens.verify(account.id())).willReturn(account);
		return call(HttpMethod.POST, "/api/auth/firebase", (String) null, Map.of("idToken", account.id()),
				expectedStatus);
	}

	JsonNode catalogService(String token, String name) {
		for (JsonNode service : call(HttpMethod.GET, "/api/client/catalog", token, null, 200).get("services")) {
			if (service.get("name").asString().equals(name)) {
				return service;
			}
		}
		throw new AssertionError("Serviço " + name + " não está no catálogo");
	}

	/** Um fluxo com um só grupo ligado, que contém o serviço indicado. */
	static Map<String, Object> graph(JsonNode service) {
		return Map.of("groups",
				List.of(Map.of("id", "grupo-1", "name", "Serviços públicos", "connected", true, "x", 0, "y", 0,
						"services", List.of(Map.of("id", "no-1", "serviceId", service.get("id"), "forms",
								service.get("forms"))))));
	}

	/** Cria um projecto publicado e devolve o seu id e os cabeçalhos com as credenciais. */
	PublishedProject publishProject(String token, JsonNode service, String webhookUrl) {
		String id = call(HttpMethod.POST, "/api/client/projects", token, Map.of("name", "Loja"), 201).get("id")
			.asString();
		String path = "/api/client/projects/" + id;
		Map<String, Object> update = new HashMap<>(Map.of("name", "Loja"));
		update.put("webhookUrl", webhookUrl);
		JsonNode project = call(HttpMethod.PUT, path, token, update, 200);
		call(HttpMethod.PUT, path + "/draft", token, Map.of("graph", graph(service), "revision", 0), 200);
		call(HttpMethod.POST, path + "/publish", token, null, 200);
		JsonNode credential = call(HttpMethod.POST, path + "/credentials", token, Map.of("name", "Site"), 201);
		return new PublishedProject(id, project.get("webhookSecret").asString(),
				Map.of("X-Api-Key", credential.get("apiKey").asString(), "X-Api-Password",
						credential.get("apiPassword").asString()));
	}

	record PublishedProject(String id, String webhookSecret, Map<String, String> credentials) {

		String clientPath() {
			return "/api/client/projects/" + id;
		}

		String sdkPath() {
			return "/api/public/projects/" + id;
		}

		Map<String, String> headers(String idempotencyKey) {
			Map<String, String> headers = new HashMap<>(credentials);
			headers.put("Idempotency-Key", idempotencyKey);
			return headers;
		}

	}

}
