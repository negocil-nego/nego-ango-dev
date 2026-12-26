package com.negocil.ango.dev;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class ServiceApprovalTests extends IntegrationTest {

	private Map<String, Object> request(String token, String name) {
		JsonNode catalog = call(HttpMethod.GET, "/api/client/catalog", token, null, 200);
		return Map.of("groupId", catalog.get("groups").get(0).get("id"), "name", name, "forms",
				List.of(catalog.get("forms").get(0)));
	}

	private boolean inCatalog(String name) {
		return StreamSupport
			.stream(call(HttpMethod.GET, "/api/client/catalog", newClientToken(), null, 200).get("services")
				.spliterator(), false)
			.anyMatch((service) -> service.get("name").asString().equals(name));
	}

	@Test
	void aClientServiceReachesTheCatalogOnlyAfterApproval() {
		String owner = newClientToken();
		String admin = adminToken();
		String id = call(HttpMethod.POST, "/api/client/services", owner, request(owner, "Táxi Kianda"), 201).get("id")
			.asString();
		String path = "/api/client/services/" + id;
		assertThat(inCatalog("Táxi Kianda")).isFalse();
		call(HttpMethod.POST, "/api/admin/services/" + id + "/approve", admin, null, 409);

		call(HttpMethod.POST, path + "/submit", owner, null, 200);
		call(HttpMethod.PUT, path, owner, request(owner, "Outro nome"), 409);

		JsonNode rejected = call(HttpMethod.POST, "/api/admin/services/" + id + "/reject", admin,
				Map.of("reason", "Falta o logótipo"), 200);
		assertThat(rejected.get("rejectionReason").asString()).isEqualTo("Falta o logótipo");
		assertThat(inCatalog("Táxi Kianda")).isFalse();

		call(HttpMethod.PUT, path, owner, request(owner, "Táxi Kianda"), 200);
		call(HttpMethod.POST, path + "/submit", owner, null, 200);
		call(HttpMethod.POST, "/api/admin/services/" + id + "/approve", admin, null, 200);
		assertThat(inCatalog("Táxi Kianda")).isTrue();
		call(HttpMethod.DELETE, path, owner, null, 409);

		JsonNode lastEntry = call(HttpMethod.GET, "/api/admin/audit", admin, null, 200).get("items").get(0);
		assertThat(lastEntry.get("action").asString()).isEqualTo("SERVICE_APPROVED");
		assertThat(lastEntry.get("target").asString()).isEqualTo("Táxi Kianda");
	}

	@Test
	void editingAnApprovedServiceKeepsThePreviousVersionUntilApproval() {
		String owner = newClientToken();
		String admin = adminToken();
		String id = call(HttpMethod.POST, "/api/client/services", owner, request(owner, "Versão Um"), 201).get("id")
			.asString();
		call(HttpMethod.POST, "/api/client/services/" + id + "/submit", owner, null, 200);
		call(HttpMethod.POST, "/api/admin/services/" + id + "/approve", admin, null, 200);

		JsonNode edited = call(HttpMethod.PUT, "/api/client/services/" + id, owner, request(owner, "Versão Dois"), 200);
		assertThat(edited.get("version").asInt()).isEqualTo(2);
		assertThat(inCatalog("Versão Um")).isTrue();
		assertThat(inCatalog("Versão Dois")).isFalse();

		call(HttpMethod.POST, "/api/client/services/" + id + "/submit", owner, null, 200);
		call(HttpMethod.POST, "/api/admin/services/" + id + "/approve", admin, null, 200);
		assertThat(inCatalog("Versão Um")).isFalse();
		assertThat(inCatalog("Versão Dois")).isTrue();

		call(HttpMethod.POST, "/api/admin/services/" + id + "/suspend", admin, null, 200);
		assertThat(inCatalog("Versão Dois")).isFalse();
		call(HttpMethod.POST, "/api/admin/services/" + id + "/resume", admin, null, 200);
		assertThat(inCatalog("Versão Dois")).isTrue();
	}

	@Test
	void aClientCannotTouchSomeoneElsesService() {
		String owner = newClientToken();
		String id = call(HttpMethod.POST, "/api/client/services", owner, request(owner, "Privado"), 201).get("id")
			.asString();
		String other = newClientToken();
		call(HttpMethod.PUT, "/api/client/services/" + id, other, request(other, "Roubado"), 404);
		call(HttpMethod.DELETE, "/api/client/services/" + id, other, null, 404);
		call(HttpMethod.DELETE, "/api/client/services/" + id, owner, null, 204);
	}

	@Test
	void anUnapprovedServiceCanBeDraftedButNotPublished() {
		String owner = newClientToken();
		JsonNode service = call(HttpMethod.POST, "/api/client/services", owner, request(owner, "Por aprovar"), 201);
		String project = "/api/client/projects/"
				+ call(HttpMethod.POST, "/api/client/projects", owner, Map.of("name", "Teste"), 201).get("id")
					.asString();
		call(HttpMethod.PUT, project + "/draft", owner, Map.of("graph", graph(service), "revision", 0), 200);
		JsonNode error = call(HttpMethod.POST, project + "/publish", owner, null, 422);
		assertThat(error.get("detail").asString()).contains("Por aprovar");
	}

}
