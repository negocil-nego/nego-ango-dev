package com.negocil.ango.dev;

import static org.assertj.core.api.Assertions.assertThat;
import static org.awaitility.Awaitility.await;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class SdkFlowTests extends IntegrationTest {

	private record Received(String signature, String body) {
	}

	private final List<Received> received = new CopyOnWriteArrayList<>();

	/** Quantos pedidos o sistema do cliente recusa antes de aceitar. */
	private final AtomicInteger failures = new AtomicInteger();

	private HttpServer clientSystem;

	private String webhookUrl;

	@BeforeEach
	void startClientSystem() throws IOException {
		clientSystem = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
		clientSystem.createContext("/", (exchange) -> {
			received.add(new Received(exchange.getRequestHeaders().getFirst("X-Nego-Signature"),
					new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8)));
			exchange.sendResponseHeaders((failures.getAndDecrement() > 0) ? 500 : 204, -1);
			exchange.close();
		});
		clientSystem.start();
		webhookUrl = "http://127.0.0.1:" + clientSystem.getAddress().getPort() + "/webhook";
	}

	@AfterEach
	void stopClientSystem() {
		clientSystem.stop(0);
	}

	private Map<String, Object> submission(JsonNode service, Map<String, String> values) {
		return Map.of("serviceId", service.get("id"), "formId", service.get("forms").get(0).get("id"), "values",
				values, "metadata", Map.of("pedido", "42"));
	}

	private JsonNode firstRow(String token, PublishedProject project) {
		return call(HttpMethod.GET, project.clientPath() + "/submissions", token, null, 200).get("items").get(0);
	}

	private void awaitStatus(String token, PublishedProject project, String status) {
		await().atMost(Duration.ofSeconds(40))
			.untilAsserted(() -> assertThat(firstRow(token, project).get("webhookStatus").asString()).isEqualTo(status));
	}

	@Test
	void theSdkReadsTheFlowAndTheWebhookArrivesSigned() throws Exception {
		String token = newClientToken();
		JsonNode ande = catalogService(token, "Ande");
		PublishedProject project = publishProject(token, ande, webhookUrl);

		JsonNode flow = call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200);
		JsonNode field = flow.at("/groups/0/services/0/forms/0/fields/0");
		assertThat(field.get("key").asString()).isEqualTo("entity");
		assertThat(field.get("type").asString()).isEqualTo("text");

		String id = call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("envio-1"),
				submission(ande, Map.of("entity", " 00123 ", "reference", "999", "extra", "ignorado")), 201)
			.get("submissionId")
			.asString();
		// Repetir o mesmo envio não cria outra submissão.
		assertThat(call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("envio-1"),
				submission(ande, Map.of("entity", "00123", "reference", "999")), 201)
			.get("submissionId")
			.asString()).isEqualTo(id);

		awaitStatus(token, project, "DELIVERED");
		assertThat(received).hasSize(1);
		String body = received.getFirst().body();
		assertThat(body).contains("\"entity\":\"00123\"", "\"pedido\":\"42\"", id).doesNotContain("ignorado");

		String[] signature = received.getFirst().signature().split(",");
		Mac mac = Mac.getInstance("HmacSHA256");
		mac.init(new SecretKeySpec(project.webhookSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
		String expected = HexFormat.of()
			.formatHex(mac.doFinal((signature[0].substring(2) + "." + body).getBytes(StandardCharsets.UTF_8)));
		assertThat(signature[1]).isEqualTo("v1=" + expected);
	}

	@Test
	void aFailedWebhookIsRetried() {
		failures.set(2);
		String token = newClientToken();
		JsonNode ande = catalogService(token, "Ande");
		PublishedProject project = publishProject(token, ande, webhookUrl);
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(ande, Map.of("entity", "1", "reference", "2")), 201);
		awaitStatus(token, project, "DELIVERED");
		assertThat(firstRow(token, project).get("webhookAttempts").asInt()).isEqualTo(3);
	}

	@Test
	void aDeadWebhookCanBeSentAgainByTheAdmin() {
		failures.set(3);
		String token = newClientToken();
		String admin = adminToken();
		JsonNode ande = catalogService(token, "Ande");
		PublishedProject project = publishProject(token, ande, webhookUrl);
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(ande, Map.of("entity", "1", "reference", "2")), 201);
		awaitStatus(token, project, "DEAD");

		JsonNode dead = call(HttpMethod.GET, "/api/admin/deliveries", admin, null, 200).get("items").get(0);
		assertThat(dead.get("lastError").asString()).contains("500");
		call(HttpMethod.POST, "/api/admin/deliveries/" + dead.get("id").asString() + "/retry", admin, null, 202);
		awaitStatus(token, project, "DELIVERED");
	}

	@Test
	void withoutAWebhookTheSubmissionIsOnlyStored() {
		String token = newClientToken();
		JsonNode ande = catalogService(token, "Ande");
		PublishedProject project = publishProject(token, ande, null);
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(ande, Map.of("entity", "1", "reference", "2")), 201);
		awaitStatus(token, project, "SKIPPED");
	}

	@Test
	void rejectsBadCredentialsAndInvalidValues() {
		String token = newClientToken();
		JsonNode ande = catalogService(token, "Ande");
		PublishedProject project = publishProject(token, ande, null);
		PublishedProject other = publishProject(token, ande, null);

		Map<String, String> wrong = new HashMap<>(project.credentials());
		wrong.put("X-Api-Password", "errada");
		call(HttpMethod.GET, project.sdkPath(), wrong, null, 401);
		call(HttpMethod.GET, project.sdkPath(), other.credentials(), null, 401);
		call(HttpMethod.GET, project.sdkPath(), Map.of(), null, 400);

		JsonNode error = call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(ande, Map.of("entity", "1")), 422);
		assertThat(error.get("fieldErrors").propertyNames()).containsExactly("reference");
	}

	@Test
	void revokingACredentialAndSuspendingAServiceTakeEffectAtOnce() {
		String token = newClientToken();
		String admin = adminToken();
		JsonNode epril = catalogService(token, "Epril");
		PublishedProject project = publishProject(token, epril, null);

		call(HttpMethod.POST, "/api/admin/services/" + epril.get("id").asString() + "/suspend", admin, null, 200);
		assertThat(call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200).get("groups")).isEmpty();
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(epril, Map.of("entity", "1", "reference", "2")), 422);
		call(HttpMethod.POST, "/api/admin/services/" + epril.get("id").asString() + "/resume", admin, null, 200);

		JsonNode credential = call(HttpMethod.GET, project.clientPath() + "/credentials", token, null, 200).get(0);
		assertThat(credential.get("apiPassword").isNull()).isTrue();
		call(HttpMethod.DELETE, project.clientPath() + "/credentials/" + credential.get("id").asString(), token, null,
				204);
		call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 401);
	}

	@Test
	void draftsDoNotReachTheSdkAndStaleSavesAreRefused() {
		String token = newClientToken();
		PublishedProject project = publishProject(token, catalogService(token, "Ande"), null);
		Map<String, Object> draft = Map.of("graph", graph(catalogService(token, "Angoplay")), "revision", 1);
		assertThat(call(HttpMethod.PUT, project.clientPath() + "/draft", token, draft, 200).get("unpublishedChanges")
			.asBoolean()).isTrue();
		assertThat(call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200)
			.at("/groups/0/services/0/name")
			.asString()).isEqualTo("Ande");
		call(HttpMethod.PUT, project.clientPath() + "/draft", token, draft, 409);
		call(HttpMethod.GET, project.clientPath(), newClientToken(), null, 404);
	}

}
