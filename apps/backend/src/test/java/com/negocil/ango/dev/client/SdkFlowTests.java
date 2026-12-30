package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

class SdkFlowTests extends SubmissionTest {

	@Test
	void rejectsBadCredentialsAndInvalidValues() {
		String token = newClientToken();
		JsonNode service = referenceService("Pagamento A");
		PublishedProject project = publishProject(token, service, null);
		PublishedProject other = publishProject(token, service, null);

		Map<String, String> wrong = new HashMap<>(project.credentials());
		wrong.put("X-Api-Password", "errada");
		call(HttpMethod.GET, project.sdkPath(), wrong, null, 401);
		call(HttpMethod.GET, project.sdkPath(), other.credentials(), null, 401);
		call(HttpMethod.GET, project.sdkPath(), Map.of(), null, 400);

		JsonNode error = call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1")), 422);
		assertThat(error.get("fieldErrors").propertyNames()).containsExactly("reference");
	}

	@Test
	void disablingACredentialAndSuspendingAServiceTakeEffectAtOnce() {
		String token = newClientToken();
		String admin = adminToken();
		JsonNode service = referenceService("Pagamento B");
		PublishedProject project = publishProject(token, service, null);

		call(HttpMethod.POST, "/api/admin/services/" + service.get("id").asString() + "/suspend", admin, null, 200);
		assertThat(call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200).get("groups")).isEmpty();
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1", "reference", "2")), 422);
		call(HttpMethod.POST, "/api/admin/services/" + service.get("id").asString() + "/resume", admin, null, 200);

		JsonNode credential = call(HttpMethod.GET, project.clientPath() + "/credentials", token, null, 200).get(0);
		assertThat(credential.get("apiPassword").isNull()).isTrue();
		call(HttpMethod.POST, project.clientPath() + "/credentials/" + credential.get("id").asString() + "/disable",
				token, null, 200);
		call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 401);
	}

	@Test
	void draftsDoNotReachTheSdkAndStaleSavesAreRefused() {
		String token = newClientToken();
		PublishedProject project = publishProject(token, referenceService("Pagamento A"), null);
		Map<String, Object> draft = Map.of("graph", graph(referenceService("Pagamento C")), "revision", 1);
		assertThat(call(HttpMethod.PUT, project.clientPath() + "/draft", token, draft, 200).get("unpublishedChanges")
			.asBoolean()).isTrue();
		assertThat(call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200)
			.at("/groups/0/services/0/name")
			.asString()).isEqualTo("Pagamento A");
		call(HttpMethod.PUT, project.clientPath() + "/draft", token, draft, 409);
		call(HttpMethod.GET, project.clientPath(), newClientToken(), null, 404);
	}

}
