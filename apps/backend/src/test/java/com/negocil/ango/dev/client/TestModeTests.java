package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Um serviço só funciona a sério enquanto o contrato estiver aprovado. */
class TestModeTests extends SubmissionTest {

	private String token;

	private JsonNode service;

	private PublishedProject project;

	@BeforeEach
	void publish() {
		token = newClientToken();
		service = referenceService("Pagamento A");
		project = publishProject(token, service, null);
	}

	@Test
	void anotherContractPutsTheServiceBackInTestModeUntilApproval() {
		assertTestMode(false);
		submit("a", 201);

		JsonNode first = submitContract(token, service);
		assertTestMode(true);
		assertThat(submit("b", 409).get("detail").asString()).contains("modo de teste");

		JsonNode second = submitContract(token, service);
		approve("contracts", first, 409);
		assertTestMode(true);
		approve("contracts", second, 200);
		assertTestMode(false);
		submit("b", 201);
	}

	@Test
	void anApprovalCanBeWithdrawn() {
		JsonNode contract = call(HttpMethod.GET, "/api/client/contracts", token, null, 200).get(0);
		assertThat(contract.get("status").asString()).isEqualTo("APPROVED");
		reject("contracts", contract, "O contrato acabou");
		assertTestMode(true);
		assertThat(call(HttpMethod.GET, "/api/client/contracts", token, null, 200).get(0)
			.get("rejectionReason")
			.asString()).isEqualTo("O contrato acabou");
	}

	@Test
	void aContractOnlyCountsForTheAccountThatSentIt() {
		String other = newClientToken();
		assertThat(call(HttpMethod.GET, "/api/client/contracts", other, null, 200)).isEmpty();
		Object document = newDocument(other);
		call(HttpMethod.PUT, "/api/client/contracts/" + service.get("id").asString(), token,
				Map.of("documentId", document), 422);
		assertTestMode(false);
		call(HttpMethod.GET, "/api/admin/contracts", other, null, 403);
	}

	private void assertTestMode(boolean expected) {
		JsonNode flow = call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200);
		assertThat(flow.at("/groups/0/services/0/testMode").asBoolean()).isEqualTo(expected);
	}

	private JsonNode submit(String key, int expectedStatus) {
		return call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers(key),
				submission(service, Map.of("entity", "1", "reference", "2")), expectedStatus);
	}

}
