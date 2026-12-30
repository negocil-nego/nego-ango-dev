package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpServletResponse;
import tools.jackson.databind.JsonNode;

/** Quem abre um documento, e o que o endereço revela. */
class DocumentAccessTests extends IntegrationTest {

	@Test
	void onlyTheOwnerAndAdministratorsOpenAFile() {
		String owner = newClientToken();
		String url = upload(owner, "contrato.pdf", PDF, 201).get("url").asString();

		assertThat(download(owner, url).getResponse().getContentAsByteArray()).isEqualTo(PDF);
		assertThat(download(adminToken(), url).getResponse().getContentAsByteArray()).isEqualTo(PDF);
		assertThat(download(newClientToken(), url).getResponse().getStatus()).isEqualTo(404);
		call(HttpMethod.GET, "/api" + url, (String) null, null, 401);
		call(HttpMethod.GET, "/api/d/inventado", owner, null, 404);
	}

	@Test
	void neitherTheAddressNorTheAnswerRevealsTheStorage() {
		String owner = newClientToken();
		JsonNode document = upload(owner, "../pasta/meu contrato.pdf", PDF, 201);
		assertThat(document.propertyNames()).containsExactlyInAnyOrder("id", "name", "contentType", "size", "url");
		assertThat(document.get("url").asString()).matches("/d/[A-Za-z0-9]{10}");
		assertThat(document.get("name").asString()).isEqualTo("meu contrato.pdf");

		MockHttpServletResponse response = download(owner, document.get("url").asString()).getResponse();
		assertThat(response.getStatus()).isEqualTo(200);
		assertThat(response.getContentType()).isEqualTo("application/pdf");
		assertThat(response.getHeader("Cache-Control")).isEqualTo("no-store");
		assertThat(response.getHeader("X-Content-Type-Options")).isEqualTo("nosniff");
		assertThat(response.getHeader("Location")).isNull();
		for (String name : response.getHeaderNames()) {
			assertThat(response.getHeader(name)).doesNotContainIgnoringCase("firebase").doesNotContainIgnoringCase("google");
		}
	}

	@Test
	void acceptsOnlyPdfAndImagesByTheirContent() {
		String token = newClientToken();
		byte[] page = "<html><script>alert(1)</script></html>".getBytes(StandardCharsets.UTF_8);
		upload(token, "contrato.pdf", page, 422);
		upload(token, "vazio.pdf", new byte[0], 422);
		byte[] png = { (byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 0 };
		assertThat(upload(token, "bi.pdf", png, 201).get("contentType").asString()).isEqualTo("image/png");
	}

}
