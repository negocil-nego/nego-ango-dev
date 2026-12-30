package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Escolher o backend de um projecto e o que os SDKs recebem quando não o indicam. */
class BaseUrlTests extends IntegrationTest {

	@Test
	void theSdkLearnsTheBackendChosenInTheProject() {
		String token = newClientToken();
		PublishedProject project = publishProject(token, referenceService("Pagamento A"), null);
		assertThat(backendOf(project).isNull()).isTrue();

		JsonNode saved = change(token, project, "https://outro.example.com/", 200);
		assertThat(saved.get("baseUrl").asString()).isEqualTo("https://outro.example.com");
		assertThat(backendOf(project).asString()).isEqualTo("https://outro.example.com");

		change(token, project, "http://192.168.1.20:8080", 200);
		change(token, project, "", 200);
		assertThat(backendOf(project).isNull()).isTrue();
	}

	@Test
	void refusesInvalidAddressesAndOtherOwners() {
		String token = newClientToken();
		PublishedProject project = publishProject(token, referenceService("Pagamento A"), null);
		for (String url : List.of("http://outro.example.com", "outro.example.com", "https://a@b.com",
				"https://b.com?x=1", "http://10.evil.com", "javascript:alert(1)")) {
			assertThat(change(token, project, url, 422).get("fieldErrors").has("baseUrl")).as(url).isTrue();
		}
		change(newClientToken(), project, "https://outro.example.com", 404);

		Map<String, String> wrong = new HashMap<>(project.credentials());
		wrong.put("X-Api-Password", "errada");
		call(HttpMethod.GET, project.sdkPath() + "/backend", wrong, null, 401);
	}

	private JsonNode backendOf(PublishedProject project) {
		return call(HttpMethod.GET, project.sdkPath() + "/backend", project.credentials(), null, 200).get("baseUrl");
	}

	private JsonNode change(String token, PublishedProject project, String url, int expectedStatus) {
		return call(HttpMethod.PUT, project.clientPath() + "/base-url", token, Map.of("baseUrl", url), expectedStatus);
	}

}
