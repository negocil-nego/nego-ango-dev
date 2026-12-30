package com.negocil.ango.dev.admin;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** As regras para criar cargos e para os dar a alguém. */
class AdminRolesTests extends RoleTest {

	@Test
	void nobodyGivesMoreThanTheyHave() {
		JsonNode limited = role("USERS_MANAGE", "ROLES_MANAGE", "GROUPS_VIEW");
		String token = tokenWith(limited);
		JsonNode stronger = role("GROUPS_MANAGE");

		call(HttpMethod.POST, USERS, token, person(fullAccess()), 403);
		call(HttpMethod.POST, USERS, token, person(stronger), 403);
		call(HttpMethod.POST, USERS, token, person(role("GROUPS_VIEW")), 201);
		call(HttpMethod.POST, ROLES, token, body("GROUPS_MANAGE"), 403);
		call(HttpMethod.PUT, ROLES + "/" + stronger.get("id").asString(), token, body("GROUPS_VIEW"), 403);
		call(HttpMethod.PUT, ROLES + "/" + limited.get("id").asString(), token, body("GROUPS_VIEW"), 409);

		String owner = call(HttpMethod.GET, "/api/me", adminToken(), null, 200).get("id").asString();
		call(HttpMethod.PUT, USERS + "/" + owner, token, Map.of("role", "CLIENT", "active", false), 403);
	}

	@Test
	void theFullAccessRoleAndRolesInUseStay() {
		String full = ROLES + "/" + fullAccess().get("id").asString();
		call(HttpMethod.PUT, full, adminToken(), body("GROUPS_VIEW"), 409);
		call(HttpMethod.DELETE, full, adminToken(), null, 409);

		JsonNode role = role("GROUPS_VIEW");
		String path = ROLES + "/" + role.get("id").asString();
		String id = call(HttpMethod.POST, USERS, adminToken(), person(role), 201).get("user").get("id").asString();
		call(HttpMethod.DELETE, path, adminToken(), null, 409);
		call(HttpMethod.PUT, USERS + "/" + id, adminToken(), Map.of("role", "CLIENT", "active", true), 200);
		call(HttpMethod.DELETE, path, adminToken(), null, 204);
	}

	@Test
	void refusesIncompleteOrRepeatedData() {
		JsonNode role = role("GROUPS_VIEW");
		Map<String, Object> person = person(role);
		call(HttpMethod.POST, USERS, adminToken(), Map.of("name", "Sem cargo", "email", "sem@example.com"), 400);
		String id = call(HttpMethod.POST, USERS, adminToken(), person, 201).get("user").get("id").asString();
		call(HttpMethod.POST, USERS, adminToken(), person, 409);
		call(HttpMethod.PUT, USERS + "/" + id, adminToken(), Map.of("role", "ADMIN", "active", true), 422);
		call(HttpMethod.POST, ROLES, adminToken(), body(), 400);
		call(HttpMethod.POST, ROLES, adminToken(),
				Map.of("name", role.get("name").asString().toUpperCase(), "permissions", List.of("GROUPS_VIEW")), 409);
	}

}
