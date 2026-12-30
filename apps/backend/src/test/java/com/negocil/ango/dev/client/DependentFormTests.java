package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.HttpMethod;
import tools.jackson.databind.JsonNode;

/** Um serviço da pasta tv-and-streaming, desde o seed até à submissão feita por um SDK. */
class DependentFormTests extends SubmissionTest {

	@Autowired
	private List<ApplicationRunner> runners;

	@Autowired
	private ApplicationArguments arguments;

	@Test
	void theSdkReceivesTheRulesAndTheBackendEnforcesThem() {
		String token = newClientToken();
		JsonNode zap = catalogService(token, "ZAP");
		assertThat(zap.get("groupName").asString()).isEqualTo("TV e Streaming");
		assertThat(zap.get("value").asString()).isEqualTo("ZAP");
		PublishedProject project = publishProject(token, zap, null);

		JsonNode fields = call(HttpMethod.GET, project.sdkPath(), project.credentials(), null, 200)
			.at("/groups/0/services/0/forms/0/fields");
		assertThat(fields.at("/1/type").asString()).isEqualTo("switch");
		assertThat(fields.at("/1/dependenceFormId")).isEqualTo(fields.at("/0/id"));
		assertThat(fields.at("/1/switch/0/optionId")).isEqualTo(fields.at("/0/options/0/id"));

		String path = project.sdkPath() + "/submissions";
		JsonNode error = call(HttpMethod.POST, path, project.headers("a"), submission(zap,
				Map.of("service", "ZAP_LINK", "operation", "FIBRA_10MB", "reference", "1")), 422);
		assertThat(error.get("fieldErrors").propertyNames()).containsExactly("operation");
		call(HttpMethod.POST, path, project.headers("b"), submission(zap,
				Map.of("service", "ZAP_LINK", "operation", "ZAP_LINK_6MB", "reference", "1")), 201);
	}

	@Test
	void theAdminCanChangeAServiceThatIsAlreadyApproved() {
		JsonNode service = catalogService(newClientToken(), "TVCABO");
		JsonNode updated = call(HttpMethod.PUT, "/api/admin/services/" + service.get("id").asString(), adminToken(),
				Map.of("groupId", service.get("groupId"), "name", "TVCABO", "value", "TV_CABO", "forms",
						service.get("forms")),
				200);
		assertThat(updated.get("version").asInt()).isEqualTo(2);
		assertThat(catalogService(newClientToken(), "TVCABO").get("value").asString()).isEqualTo("TV_CABO");
	}

	@Test
	void startingAgainDoesNotRepeatTheSeed() throws Exception {
		int before = call(HttpMethod.GET, "/api/admin/services", adminToken(), null, 200).size();
		for (ApplicationRunner runner : runners) {
			runner.run(arguments);
		}
		assertThat(call(HttpMethod.GET, "/api/admin/services", adminToken(), null, 200)).hasSize(before);
	}

}
