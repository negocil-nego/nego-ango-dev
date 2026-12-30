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
				"profiles", "projects", "projects/totals", "users/totals", "overview")) {
			call(HttpMethod.GET, "/api/admin/" + list, admin, null, 200);
			call(HttpMethod.GET, "/api/admin/" + list, (String) null, null, 401);
		}
		assertThat(call(HttpMethod.GET, "/api/me", admin, null, 200).get("role").asString()).isEqualTo("ADMIN");
	}

	@Test
	void usersAreFilteredByTheSameGroupsThatAreCounted() {
		String admin = adminToken();
		JsonNode totals = call(HttpMethod.GET, "/api/admin/users/totals", admin, null, 200);
		for (String filter : List.of("ALL", "CLIENT", "ADMIN", "INACTIVE")) {
			JsonNode page = call(HttpMethod.GET, "/api/admin/users?filter=" + filter, admin, null, 200);
			assertThat(page.get("total").asLong()).as(filter).isEqualTo(totals.get(filter).asLong());
		}
		assertThat(totals.get("ADMIN").asLong()).isPositive();
	}

	@Test
	void theOverviewCountsWhatTheListsShow() {
		String admin = adminToken();
		JsonNode totals = call(HttpMethod.GET, "/api/admin/overview", admin, null, 200).get("totals");
		assertThat(totals.get("services").asInt())
			.isEqualTo(call(HttpMethod.GET, "/api/admin/services", admin, null, 200).size());
		assertThat(totals.get("groups").asInt())
			.isEqualTo(call(HttpMethod.GET, "/api/admin/groups", admin, null, 200).size());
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
