package com.negocil.ango.dev.admin;

import com.negocil.ango.dev.common.ApiTest;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Passos dos testes de cargos: criar um cargo, criar uma pessoa e entrar com ela. */
abstract class RoleTest extends ApiTest {

	static final String ROLES = "/api/admin/roles";

	static final String USERS = "/api/admin/users";

	JsonNode role(String... permissions) {
		return call(HttpMethod.POST, ROLES, adminToken(), body(permissions), 201);
	}

	static Map<String, Object> body(String... permissions) {
		return Map.of("name", "Cargo " + UUID.randomUUID(), "permissions", List.of(permissions));
	}

	static Map<String, Object> person(JsonNode role) {
		return Map.of("name", "Pessoa", "email", UUID.randomUUID() + "@example.com", "adminRoleId",
				role.get("id").asString());
	}

	/** Cria uma conta com este cargo e entra com a senha que o backend devolveu. */
	String tokenWith(JsonNode role) {
		JsonNode account = call(HttpMethod.POST, USERS, adminToken(), person(role), 201);
		return call(HttpMethod.POST, "/api/auth/login", (String) null, Map.of("email",
				account.get("user").get("email").asString(), "password", account.get("password").asString()), 200)
			.get("token")
			.asString();
	}

	JsonNode fullAccess() {
		return call(HttpMethod.GET, ROLES, adminToken(), null, 200).get(0);
	}

}
