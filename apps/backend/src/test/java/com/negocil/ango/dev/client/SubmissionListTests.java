package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class SubmissionListTests extends SubmissionTest {

	@Test
	void theListCanBeSearchedAndFiltered() {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento L");
		PublishedProject project = publishProject(token, service, null);
		send(project, service, "a", "Entidade-Um", "50%");
		send(project, service, "b", "Entidade-Dois", "500");
		awaitStatus(token, project, "SKIPPED");

		assertThat(total(token, project, "")).isEqualTo(2);
		assertThat(total(token, project, "?search=entidade-um")).isEqualTo(1);
		assertThat(total(token, project, "?search=PAGAMENTO")).isEqualTo(2);
		// O nome do campo não conta, e o % é procurado tal como está.
		assertThat(total(token, project, "?search=reference")).isZero();
		assertThat(total(token, project, "?search=50%")).isEqualTo(1);

		assertThat(total(token, project, "?service=" + service.get("id").asString())).isEqualTo(2);
		assertThat(total(token, project, "?service=" + project.id())).isZero();
		assertThat(total(token, project, "?status=DEAD")).isZero();
		Instant now = Instant.now();
		assertThat(total(token, project, "?from=" + now.minus(1, ChronoUnit.HOURS))).isEqualTo(2);
		assertThat(total(token, project, "?from=" + now.plus(1, ChronoUnit.HOURS))).isZero();
	}

	@Test
	void theSummaryCountsOnlyTheProjectOfItsOwner() {
		String token = newClientToken();
		JsonNode most = referenceService("Pagamento M");
		PublishedProject project = publishProject(token, most, null);
		PublishedProject other = publishProject(token, most, null);
		send(project, most, "a", "1", "2");
		send(project, most, "b", "1", "2");
		send(other, most, "a", "1", "2");
		awaitStatus(token, project, "SKIPPED");

		String path = project.clientPath() + "/submissions/summary";
		JsonNode summary = call(HttpMethod.GET, path, token, null, 200);
		assertThat(summary.get("total").asInt()).isEqualTo(2);
		assertThat(summary.get("byStatus").propertyNames()).contains("DELIVERED", "DEAD", "SKIPPED");
		assertThat(summary.get("services")).hasSize(1);
		assertThat(summary.at("/services/0/name").asString()).isEqualTo("Pagamento M");
		assertThat(summary.at("/services/0/submissions").asInt()).isEqualTo(2);

		call(HttpMethod.GET, path, newClientToken(), null, 404);
	}

	private void send(PublishedProject project, JsonNode service, String key, String entity, String reference) {
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers(key),
				submission(service, Map.of("entity", entity, "reference", reference)), 201);
	}

	private int total(String token, PublishedProject project, String query) {
		return call(HttpMethod.GET, project.clientPath() + "/submissions" + query, token, null, 200).get("total")
			.asInt();
	}

}
