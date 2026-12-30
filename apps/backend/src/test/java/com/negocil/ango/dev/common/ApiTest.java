package com.negocil.ango.dev.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Arranca o backend e chama a API como uma aplicação cliente, a confirmar o estado HTTP. */
@SpringBootTest(classes = Application.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import({ TestcontainersConfig.class, InMemoryStorage.class })
public abstract class ApiTest {

	@Autowired
	protected MockMvcTester mvc;

	@Autowired
	protected JsonMapper jsonMapper;

	protected JsonNode call(HttpMethod method, String path, String token, Object body, int expectedStatus) {
		return call(method, path, (token != null) ? Map.of("Authorization", "Bearer " + token) : Map.of(), body,
				expectedStatus);
	}

	protected JsonNode call(HttpMethod method, String path, Map<String, String> headers, Object body, int expectedStatus) {
		MockMvcTester.MockMvcRequestBuilder request = mvc.method(method).uri(path);
		headers.forEach(request::header);
		if (body != null) {
			request.contentType(MediaType.APPLICATION_JSON).content(jsonMapper.writeValueAsString(body));
		}
		MvcTestResult result = request.exchange();
		String content = new String(result.getResponse().getContentAsByteArray(),
				java.nio.charset.StandardCharsets.UTF_8);
		assertThat(result.getResponse().getStatus()).as("%s %s: %s", method, path, content).isEqualTo(expectedStatus);
		return content.isEmpty() ? null : jsonMapper.readTree(content);
	}

	protected String adminToken() {
		return call(HttpMethod.POST, "/api/auth/login", (String) null,
				Map.of("email", "yango.owner.seed@example.com", "password", "senha-do-admin-de-teste"), 200)
			.get("token")
			.asString();
	}

}
