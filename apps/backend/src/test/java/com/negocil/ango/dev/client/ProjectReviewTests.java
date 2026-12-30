package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** A aprovação de projectos pelo administrador, e o que ela muda para quem usa os SDKs. */
class ProjectReviewTests extends SubmissionTest {

	@Test
	void aProjectOnlyWorksWhileItIsApproved() {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento A");
		PublishedProject project = publishProject(token, service, null);
		assertThat(testMode(project)).isFalse();

		answerProject(project.id(), "reject", "A descrição não corresponde", 200);
		assertThat(testMode(project)).isTrue();
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1", "reference", "2")), 409);
		JsonNode seen = call(HttpMethod.GET, project.clientPath(), token, null, 200);
		assertThat(seen.get("rejectionReason").asString()).isEqualTo("A descrição não corresponde");

		assertThat(publish(token, project.id()).get("reviewStatus").asString()).isEqualTo("IN_REVIEW");
		assertThat(testMode(project)).isTrue();
		answerProject(project.id(), "approve", null, 200);
		answerProject(project.id(), "approve", null, 409);
		assertThat(publish(token, project.id()).get("reviewStatus").asString()).isEqualTo("APPROVED");
		assertThat(testMode(project)).isFalse();
	}

	@Test
	void aDraftHasNothingToApproveAndOnlyAdminsAnswer() {
		String token = newClientToken();
		String id = call(HttpMethod.POST, "/api/client/projects", token, Map.of("name", "Loja"), 201).get("id").asString();
		assertThat(file(id).get("status").asString()).isEqualTo("DRAFT");
		answerProject(id, "approve", null, 409);
		answerProject(id, "reject", " ", 400);
		call(HttpMethod.POST, "/api/admin/projects/" + id + "/approve", token, null, 403);
		call(HttpMethod.GET, "/api/admin/projects/" + id, token, null, 403);
		call(HttpMethod.DELETE, "/api/client/projects/" + id, token, null, 204);
		call(HttpMethod.GET, "/api/admin/projects/" + id, adminToken(), null, 404);
	}

	@Test
	void theFileHasTheProjectTheOwnerAndTheDocuments() {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento B");
		PublishedProject project = publishProject(token, service, "https://example.com/webhook");
		JsonNode file = file(project.id());
		assertThat(file.toString()).doesNotContain(project.webhookSecret());
		assertThat(file.get("reviewedBy").asString()).isNotBlank();
		assertThat(file.at("/groups/0/services/0/service/name").asString()).isEqualTo("Pagamento B");
		assertThat(file.at("/groups/0/services/0/needsContract").asBoolean()).isTrue();
		assertThat(file.at("/groups/0/services/0/contract/document/url").asString()).startsWith("/d/");
		assertThat(file.at("/profile/identityDocument/url").asString()).startsWith("/d/");
		String email = file.at("/owner/email").asString();
		JsonNode found = call(HttpMethod.GET, "/api/admin/projects?status=APPROVED&search=" + email, adminToken(), null,
				200);
		assertThat(found.get("total").asInt()).isEqualTo(1);
		assertThat(found.at("/items/0/services/0/name").asString()).isEqualTo("Pagamento B");
	}

	@Test
	void theOverviewCountsProjectsPerService() {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento C");
		publishProject(token, service, null);
		publishProject(token, service, null);
		JsonNode draft = call(HttpMethod.POST, "/api/client/projects", token, Map.of("name", "Rascunho"), 201);
		call(HttpMethod.PUT, "/api/client/projects/" + draft.get("id").asString() + "/draft", token,
				Map.of("graph", graph(service), "revision", 0), 200);
		JsonNode overview = call(HttpMethod.GET, "/api/admin/overview", adminToken(), null, 200);
		assertThat(overview.get("groups").findParents("projects")).anySatisfy((entry) -> {
			assertThat(entry.get("id")).isEqualTo(service.get("id"));
			assertThat(entry.get("projects").asInt()).isEqualTo(3);
		});
		assertThat(overview.get("latestProjects").get(0).get("name").asString()).isEqualTo("Rascunho");
	}

	private JsonNode file(String id) {
		return call(HttpMethod.GET, "/api/admin/projects/" + id, adminToken(), null, 200);
	}

	private JsonNode publish(String token, String id) {
		return call(HttpMethod.POST, "/api/client/projects/" + id + "/publish", token, null, 200);
	}

	private boolean testMode(PublishedProject project) {
		return call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200)
			.at("/groups/0/services/0/testMode")
			.asBoolean();
	}

}
