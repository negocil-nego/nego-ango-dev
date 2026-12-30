package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class ServiceOwnershipTests extends IntegrationTest {

	@Test
	void aClientCannotTouchSomeoneElsesService() {
		String owner = newClientToken();
		String id = call(HttpMethod.POST, "/api/client/services", owner, serviceRequest(owner, "Privado"), 201).get("id")
			.asString();
		String other = newClientToken();
		call(HttpMethod.PUT, "/api/client/services/" + id, other, serviceRequest(other, "Roubado"), 404);
		call(HttpMethod.DELETE, "/api/client/services/" + id, other, null, 404);
		call(HttpMethod.DELETE, "/api/client/services/" + id, owner, null, 204);
	}

	@Test
	void anUnapprovedServiceCanBeDraftedButNotPublished() {
		String owner = newClientToken();
		JsonNode service = call(HttpMethod.POST, "/api/client/services", owner, serviceRequest(owner, "Por aprovar"), 201);
		String project = "/api/client/projects/"
				+ call(HttpMethod.POST, "/api/client/projects", owner, Map.of("name", "Teste"), 201).get("id")
					.asString();
		call(HttpMethod.PUT, project + "/draft", owner, Map.of("graph", graph(service), "revision", 0), 200);
		JsonNode error = call(HttpMethod.POST, project + "/publish", owner, null, 422);
		assertThat(error.get("detail").asString()).contains("Por aprovar");
	}

}
