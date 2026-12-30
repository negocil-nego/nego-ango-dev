package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Os dados pedidos a quem publica. */
class ProfileTests extends IntegrationTest {

	private static final String PROFILE = "/api/client/profile";

	@Test
	void publishingNeedsAProfileThatWasNotRejected() {
		String token = newClientToken();
		String path = "/api/client/projects/"
				+ call(HttpMethod.POST, "/api/client/projects", token, Map.of("name", "Loja"), 201).get("id").asString();
		call(HttpMethod.PUT, path + "/draft", token,
				Map.of("graph", graph(referenceService("Pagamento A")), "revision", 0), 200);
		assertThat(call(HttpMethod.GET, PROFILE, token, null, 204)).isNull();
		call(HttpMethod.POST, path + "/publish", token, null, 409);

		JsonNode profile = submitProfile(token);
		call(HttpMethod.POST, path + "/publish", token, null, 200);

		reject("profiles", profile, "O alvará está ilegível");
		assertThat(call(HttpMethod.GET, PROFILE, token, null, 200).get("rejectionReason").asString())
			.isEqualTo("O alvará está ilegível");
		call(HttpMethod.POST, path + "/publish", token, null, 409);

		approve("profiles", submitProfile(token), 200);
		call(HttpMethod.POST, path + "/publish", token, null, 200);
	}

	@Test
	void onlyAPersonWithoutABusinessSkipsTheTaxDocument() {
		String token = newClientToken();
		Map<String, Object> request = company(token);
		request.remove("taxDocumentId");
		assertMissingTaxDocument(token, request);
		request.put("kind", "PERSON");
		request.put("commercial", true);
		assertMissingTaxDocument(token, request);
		request.put("commercial", false);
		JsonNode profile = call(HttpMethod.PUT, PROFILE, token, request, 200);
		assertThat(profile.get("taxDocument").isNull()).isTrue();
		assertThat(profile.get("status").asString()).isEqualTo("IN_REVIEW");
	}

	@Test
	void rejectsInvalidContactsAndSomeoneElsesDocuments() {
		String token = newClientToken();
		Map<String, Object> request = company(token);
		request.put("email", "sem-arroba");
		request.put("phone", "abc");
		JsonNode error = call(HttpMethod.PUT, PROFILE, token, request, 400);
		assertThat(error.get("fieldErrors").propertyNames()).containsExactlyInAnyOrder("email", "phone");
		call(HttpMethod.PUT, PROFILE, newClientToken(), company(token), 422);
	}

	private void assertMissingTaxDocument(String token, Map<String, Object> request) {
		assertThat(call(HttpMethod.PUT, PROFILE, token, request, 422).get("fieldErrors").propertyNames())
			.containsExactly("taxDocumentId");
	}

}
