package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class WebhookTests extends SubmissionTest {

	private ClientSystem clientSystem;

	@BeforeEach
	void startClientSystem() throws IOException {
		clientSystem = new ClientSystem();
	}

	@AfterEach
	void stopClientSystem() {
		clientSystem.close();
	}

	@Test
	void theSdkReadsTheFlowAndTheWebhookArrivesSigned() throws Exception {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento");
		PublishedProject project = publishProject(token, service, clientSystem.webhookUrl());

		JsonNode flow = call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200);
		JsonNode field = flow.at("/groups/0/services/0/forms/0/fields/0");
		assertThat(field.get("key").asString()).isEqualTo("entity");
		assertThat(field.get("type").asString()).isEqualTo("text");

		String id = call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("envio-1"),
				submission(service, Map.of("entity", " 00123 ", "reference", "999", "extra", "ignorado")), 201)
			.get("submissionId")
			.asString();
		// Repetir o mesmo envio não cria outra submissão.
		assertThat(call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("envio-1"),
				submission(service, Map.of("entity", "00123", "reference", "999")), 201)
			.get("submissionId")
			.asString()).isEqualTo(id);

		awaitStatus(token, project, "DELIVERED");
		assertThat(clientSystem.received).hasSize(1);
		String body = clientSystem.received.getFirst().body();
		assertThat(body).contains("\"entity\":\"00123\"", "\"pedido\":\"42\"", id).doesNotContain("ignorado");

		assertThat(clientSystem.received.getFirst().signature()).isEqualTo(
				clientSystem.received.getFirst().expectedSignature(project.webhookSecret()));
	}

	@Test
	void aFailedWebhookIsRetried() {
		clientSystem.failures.set(2);
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento");
		PublishedProject project = publishProject(token, service, clientSystem.webhookUrl());
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1", "reference", "2")), 201);
		awaitStatus(token, project, "DELIVERED");
		assertThat(firstRow(token, project).get("webhookAttempts").asInt()).isEqualTo(3);
	}

	@Test
	void aDeadWebhookCanBeSentAgainByTheAdmin() {
		clientSystem.failures.set(3);
		String token = newClientToken();
		String admin = adminToken();
		JsonNode service = referenceService("Pagamento");
		PublishedProject project = publishProject(token, service, clientSystem.webhookUrl());
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1", "reference", "2")), 201);
		awaitStatus(token, project, "DEAD");

		JsonNode dead = call(HttpMethod.GET, "/api/admin/deliveries", admin, null, 200).get("items").get(0);
		assertThat(dead.get("lastError").asString()).contains("500");
		call(HttpMethod.POST, "/api/admin/deliveries/" + dead.get("id").asString() + "/retry", admin, null, 202);
		awaitStatus(token, project, "DELIVERED");
	}

	@Test
	void withoutAWebhookTheSubmissionIsOnlyStored() {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento");
		PublishedProject project = publishProject(token, service, null);
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1", "reference", "2")), 201);
		awaitStatus(token, project, "SKIPPED");
	}

}
