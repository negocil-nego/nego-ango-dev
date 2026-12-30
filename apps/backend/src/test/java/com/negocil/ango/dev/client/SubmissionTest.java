package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import java.time.Duration;
import java.util.Map;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Passos dos testes que submetem formulários. */
abstract class SubmissionTest extends IntegrationTest {

	static Map<String, Object> submission(JsonNode service, Map<String, String> values) {
		return Map.of("serviceId", service.get("id"), "formId", service.get("forms").get(0).get("id"), "values",
				values, "metadata", Map.of("pedido", "42"));
	}

	JsonNode firstRow(String token, PublishedProject project) {
		return call(HttpMethod.GET, project.clientPath() + "/submissions", token, null, 200).get("items").get(0);
	}

	void awaitStatus(String token, PublishedProject project, String status) {
		await().atMost(Duration.ofSeconds(40))
			.untilAsserted(() -> assertThat(firstRow(token, project).get("webhookStatus").asString()).isEqualTo(status));
	}

}
