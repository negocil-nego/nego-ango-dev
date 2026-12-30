package com.negocil.ango.dev.admin;

import static org.assertj.core.api.Assertions.assertThat;

import com.negocil.ango.dev.common.ApiTest;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** O painel de administração, sem usar nada da pasta client. Continua a passar depois de ela ser apagada. */
class AdminApiTests extends ApiTest {

	@Test
	void everyListOfThePanelAnswers() {
		String admin = adminToken();
		for (String list : List.of("groups", "forms", "services", "reviews", "users", "audit", "deliveries", "contracts",
				"profiles")) {
			call(HttpMethod.GET, "/api/admin/" + list, admin, null, 200);
			call(HttpMethod.GET, "/api/admin/" + list, (String) null, null, 401);
		}
		assertThat(call(HttpMethod.GET, "/api/me", admin, null, 200).get("role").asString()).isEqualTo("ADMIN");
	}

	@Test
	void aNewGroupStaysInTheAuditLog() {
		String admin = adminToken();
		JsonNode group = call(HttpMethod.POST, "/api/admin/groups", admin, Map.of("name", "Grupo novo", "position", 90),
				201);
		JsonNode entry = call(HttpMethod.GET, "/api/admin/audit", admin, null, 200).get("items").get(0);
		assertThat(entry.get("action").asString()).isEqualTo("GROUP_CREATED");
		assertThat(entry.get("target").asString()).isEqualTo("Grupo novo");
		call(HttpMethod.DELETE, "/api/admin/groups/" + group.get("id").asString(), admin, null, 204);
	}

}
