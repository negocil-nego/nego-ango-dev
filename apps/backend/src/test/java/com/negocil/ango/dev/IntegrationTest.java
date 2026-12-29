package com.negocil.ango.dev;

import static org.mockito.BDDMockito.given;

import com.negocil.ango.dev.auth.FirebaseTokenVerifier.FirebaseAccount;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Passos que vários testes repetem: entrar, escolher um serviço e publicar um projecto. */
abstract class IntegrationTest extends ApiTest {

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

	Map<String, Object> serviceRequest(String token, String name) {
		JsonNode catalog = call(HttpMethod.GET, "/api/client/catalog", token, null, 200);
		return Map.of("groupId", catalog.get("groups").get(0).get("id"), "name", name, "forms",
				List.of(catalog.get("forms").get(0)));
	}

}
