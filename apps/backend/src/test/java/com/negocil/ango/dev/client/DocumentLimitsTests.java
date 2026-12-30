package com.negocil.ango.dev.client;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.function.IntSupplier;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

/** As rotas dos documentos param quem faz pedidos a mais, sem afectar as outras contas. */
class DocumentLimitsTests extends IntegrationTest {

	@Test
	void everyDocumentRouteHasALimit() {
		String token = newClientToken();
		assertStopsAfter(20, () -> uploadStatus(token));
		assertStopsAfter(60, () -> download(token, "/d/tentativa").getResponse().getStatus());
		assertStopsAfter(120, () -> download(token, "/client/contracts").getResponse().getStatus());
		// O limite é partilhado por estas rotas, e cada conta tem o seu.
		assertThat(download(token, "/client/profile").getResponse().getStatus()).isEqualTo(429);
		assertThat(download(newClientToken(), "/client/profile").getResponse().getStatus()).isEqualTo(204);
	}

	/** Faz o dobro dos pedidos, para o teste resistir a uma mudança de minuto a meio. */
	private void assertStopsAfter(int limit, IntSupplier request) {
		int[] statuses = IntStream.range(0, limit * 2 + 1).map((i) -> request.getAsInt()).toArray();
		assertThat(IntStream.of(statuses).limit(limit)).doesNotContain(429);
		assertThat(statuses).contains(429);
	}

	private int uploadStatus(String token) {
		return mvc.post()
			.uri("/api/client/documents")
			.multipart()
			.file(new org.springframework.mock.web.MockMultipartFile("file", PDF))
			.header("Authorization", "Bearer " + token)
			.exchange()
			.getResponse()
			.getStatus();
	}

}
