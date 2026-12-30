package com.negocil.ango.dev.common.document;

import com.negocil.ango.dev.common.config.AngoProperties;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

/** Troca a chave da conta de serviço por um token temporário e guarda-o até estar perto de expirar. */
@Component
class StorageCredentials {

	private static final String SCOPE = "https://www.googleapis.com/auth/devstorage.read_write";

	private static final String GRANT = "urn:ietf:params:oauth:grant-type:jwt-bearer";

	private final RestClient http;

	private final String file;

	private ServiceAccountKey key;

	private String token;

	private Instant renewAt = Instant.MIN;

	@Autowired
	StorageCredentials(AngoProperties properties) {
		this(RestClient.builder().requestFactory(withTimeout()), properties.firebase().credentialsFile());
	}

	StorageCredentials(RestClient.Builder builder, String file) {
		this.http = builder.build();
		this.file = file;
	}

	private static JdkClientHttpRequestFactory withTimeout() {
		JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory();
		factory.setReadTimeout(Duration.ofSeconds(15));
		return factory;
	}

	/** O ficheiro só é lido no primeiro uso, para o backend arrancar mesmo sem ele. */
	synchronized String token() throws IOException {
		Instant now = Instant.now();
		if (now.isBefore(renewAt)) {
			return token;
		}
		if (key == null) {
			key = ServiceAccountKey.read(find());
		}
		MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
		form.add("grant_type", GRANT);
		form.add("assertion", key.sign(SCOPE, now));
		JsonNode answer = http.post()
			.uri(key.tokenUri())
			.contentType(MediaType.APPLICATION_FORM_URLENCODED)
			.body(form)
			.retrieve()
			.body(JsonNode.class);
		if (answer == null || !answer.hasNonNull("access_token")) {
			throw new IOException("A resposta ao pedido de acesso não traz um token.");
		}
		token = answer.path("access_token").asString();
		// Um minuto antes do fim, para não expirar a meio de um envio.
		renewAt = now.plusSeconds(answer.path("expires_in").asLong(0) - 60);
		return token;
	}

	/** O segundo caminho serve para arrancar pela raiz do repositório, como acontece com o .env. */
	private Path find() throws IOException {
		return Stream.of(Path.of(file), Path.of("apps/backend").resolve(file))
			.filter(Files::isRegularFile)
			.findFirst()
			.orElseThrow(() -> new IOException("Falta o ficheiro da conta de serviço, indicado em FIREBASE_CREDENTIALS_FILE."));
	}

}
