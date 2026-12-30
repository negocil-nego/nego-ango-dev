package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class ServiceApprovalTests extends IntegrationTest {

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
		String id = call(HttpMethod.POST, "/api/client/services", owner, serviceRequest(owner, "Táxi Kianda"), 201).get("id")
			.asString();
		String path = "/api/client/services/" + id;
		assertThat(inCatalog("Táxi Kianda")).isFalse();
		call(HttpMethod.POST, "/api/admin/services/" + id + "/approve", admin, null, 409);

		call(HttpMethod.POST, path + "/submit", owner, null, 200);
		call(HttpMethod.PUT, path, owner, serviceRequest(owner, "Outro nome"), 409);

		JsonNode rejected = call(HttpMethod.POST, "/api/admin/services/" + id + "/reject", admin,
				Map.of("reason", "Falta o logótipo"), 200);
		assertThat(rejected.get("rejectionReason").asString()).isEqualTo("Falta o logótipo");
		assertThat(inCatalog("Táxi Kianda")).isFalse();

		call(HttpMethod.PUT, path, owner, serviceRequest(owner, "Táxi Kianda"), 200);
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
		String id = call(HttpMethod.POST, "/api/client/services", owner, serviceRequest(owner, "Versão Um"), 201)
			.get("id")
			.asString();
		call(HttpMethod.POST, "/api/client/services/" + id + "/submit", owner, null, 200);
		call(HttpMethod.POST, "/api/admin/services/" + id + "/approve", admin, null, 200);

		JsonNode edited = call(HttpMethod.PUT, "/api/client/services/" + id, owner,
				serviceRequest(owner, "Versão Dois"), 200);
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

}
