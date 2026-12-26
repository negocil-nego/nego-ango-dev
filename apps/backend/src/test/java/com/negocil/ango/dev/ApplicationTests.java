package com.negocil.ango.dev;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class ApplicationTests extends IntegrationTest {

	@Test
	void loadsTheSeed() {
		JsonNode catalog = call(HttpMethod.GET, "/api/client/catalog", newClientToken(), null, 200);
		assertThat(catalog.get("groups")).hasSizeGreaterThanOrEqualTo(5);
		assertThat(catalog.get("services")).hasSizeGreaterThanOrEqualTo(13);
		assertThat(catalog.get("forms")).hasSize(3).allSatisfy((form) -> assertThat(form.get("fields")).isNotEmpty());
	}

	@Test
	void clientsCannotReachAdminRoutes() {
		call(HttpMethod.GET, "/api/admin/groups", newClientToken(), null, 403);
		call(HttpMethod.GET, "/api/admin/groups", (String) null, null, 401);
		call(HttpMethod.GET, "/api/client/projects", (String) null, null, 401);
		call(HttpMethod.GET, "/api/admin/groups", adminToken(), null, 200);
	}

	@Test
	void documentsOnlyRoutesWithoutLogin() {
		JsonNode paths = call(HttpMethod.GET, "/v3/api-docs", (String) null, null, 200).get("paths");
		assertThat(paths.propertyNames()).containsExactlyInAnyOrder("/api/auth/login", "/api/auth/register",
				"/api/public/projects/{projectId}", "/api/public/projects/{projectId}/submissions");
	}

	@Test
	void rejectsDuplicateAccountsAndWrongPasswords() {
		Map<String, String> account = Map.of("name", "Ana", "username", "ana", "email", "ana@example.com", "password",
				"senha-comprida");
		call(HttpMethod.POST, "/api/auth/register", (String) null, account, 201);
		JsonNode error = call(HttpMethod.POST, "/api/auth/register", (String) null, account, 422);
		assertThat(error.get("fieldErrors").propertyNames()).containsExactlyInAnyOrder("email", "username");
		call(HttpMethod.POST, "/api/auth/login", (String) null,
				Map.of("email", "ANA@example.com", "password", "senha-comprida"), 200);
		call(HttpMethod.POST, "/api/auth/login", (String) null,
				Map.of("email", "ana@example.com", "password", "outra-senha"), 401);
	}

	@Test
	void disablingAnAccountEndsItsSession() {
		String client = newClientToken();
		String id = call(HttpMethod.GET, "/api/me", client, null, 200).get("id").asString();
		call(HttpMethod.PUT, "/api/admin/users/" + id, adminToken(), Map.of("role", "CLIENT", "active", false), 200);
		call(HttpMethod.GET, "/api/me", client, null, 401);
	}

}
