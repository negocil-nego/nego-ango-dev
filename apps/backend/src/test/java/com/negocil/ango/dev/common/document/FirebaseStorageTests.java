package com.negocil.ango.dev.common.document;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.negocil.ango.dev.common.core.ApiException;
import java.io.IOException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

/** Os pedidos ao Firebase, sem o contactar. */
class FirebaseStorageTests {

	private static final String HOST = "https://storage.googleapis.com";

	private final RestClient.Builder builder = RestClient.builder();

	private final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

	private final StorageCredentials credentials = mock();

	private final FirebaseStorage storage = new FirebaseStorage(builder, credentials, "balde");

	@BeforeEach
	void token() throws IOException {
		given(credentials.token()).willReturn("token");
	}

	@Test
	void writesReadsAndDeletes() {
		byte[] bytes = { 1, 2, 3 };
		server.expect(requestTo(HOST + "/upload/storage/v1/b/balde/o?uploadType=media&name=documents%2Fa"))
			.andExpect(method(HttpMethod.POST))
			.andExpect(header("Authorization", "Bearer token"))
			.andExpect(header("Content-Type", "application/pdf"))
			.andExpect(content().bytes(bytes))
			.andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
		server.expect(requestTo(HOST + "/storage/v1/b/balde/o/documents%2Fa?alt=media"))
			.andRespond(withSuccess(bytes, MediaType.APPLICATION_PDF));
		server.expect(requestTo(HOST + "/storage/v1/b/balde/o/documents%2Fa"))
			.andExpect(method(HttpMethod.DELETE))
			.andRespond(withStatus(HttpStatus.NOT_FOUND));

		storage.write("documents/a", "application/pdf", bytes);
		assertThat(storage.read("documents/a")).isEqualTo(bytes);
		storage.delete("documents/a");
		server.verify();
	}

	@Test
	void aFailureDoesNotSayWhichServiceIsUsed() throws IOException {
		given(credentials.token()).willThrow(new IOException("firebase"));
		assertThatExceptionOfType(ApiException.class).isThrownBy(() -> storage.read("documents/a"))
			.satisfies((error) -> assertThat(error.getStatus()).isEqualTo(HttpStatus.BAD_GATEWAY))
			.withMessageNotContainingAny("Firebase", "firebase", "Google");
	}

}
