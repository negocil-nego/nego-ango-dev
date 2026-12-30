package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Trocar e desactivar o que os SDKs usam para entrar. */
class SdkAccessTests extends SubmissionTest {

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
	void aNewSdkIdKeepsTheFlowAndTheSubmissions() {
		call(HttpMethod.POST, project.sdkPath() + "/submissions", project.headers("a"),
				submission(service, Map.of("entity", "1", "reference", "2")), 201);

		String sdkId = change("/sdk-id/rotate").get("sdkId").asString();

		assertThat(sdkId).isNotEqualTo(project.sdkId());
		read(project.sdkPath(), project.credentials(), 401);
		JsonNode flow = read("/api/public/projects/" + sdkId, project.credentials(), 200);
		assertThat(flow.get("id").asString()).isEqualTo(sdkId);
		assertThat(flow.get("groups")).hasSize(1);
		assertThat(firstRow(token, project)).isNotNull();
	}

	@Test
	void theSdkIdCanBeDisabledAndEnabled() {
		assertThat(change("/sdk-id/disable").get("sdkIdEnabled").asBoolean()).isFalse();
		read(project.sdkPath(), project.credentials(), 401);
		assertThat(change("/sdk-id/enable").get("sdkIdEnabled").asBoolean()).isTrue();
		read(project.sdkPath(), project.credentials(), 200);
	}

	@Test
	void theKeyAndThePasswordAreReplacedSeparately() {
		String credential = credentialPath();
		Map<String, String> headers = new HashMap<>(project.credentials());

		JsonNode newKey = change(credential + "/rotate-key");
		assertThat(newKey.get("apiPassword").isNull()).isTrue();
		read(project.sdkPath(), headers, 401);
		headers.put("X-Api-Key", newKey.get("apiKey").asString());
		read(project.sdkPath(), headers, 200);

		JsonNode newPassword = change(credential + "/rotate-password");
		read(project.sdkPath(), headers, 401);
		headers.put("X-Api-Password", newPassword.get("apiPassword").asString());
		read(project.sdkPath(), headers, 200);

		change(credential + "/disable");
		read(project.sdkPath(), headers, 401);
		change(credential + "/enable");
		read(project.sdkPath(), headers, 200);
	}

	@Test
	void onlyTheOwnerCanChangeThem() {
		String other = newClientToken();
		call(HttpMethod.POST, project.clientPath() + "/sdk-id/rotate", other, null, 404);
		call(HttpMethod.POST, project.clientPath() + credentialPath() + "/rotate-password", other, null, 404);
		read(project.sdkPath(), project.credentials(), 200);
	}

	private String credentialPath() {
		return "/credentials/" + call(HttpMethod.GET, project.clientPath() + "/credentials", token, null, 200).get(0)
			.get("id")
			.asString();
	}

	private JsonNode change(String path) {
		return call(HttpMethod.POST, project.clientPath() + path, token, null, 200);
	}

	private JsonNode read(String path, Map<String, String> headers, int expectedStatus) {
		return call(HttpMethod.GET, path, headers, null, expectedStatus);
	}

}
