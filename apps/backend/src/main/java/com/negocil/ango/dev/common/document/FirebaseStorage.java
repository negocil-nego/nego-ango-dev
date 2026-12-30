package com.negocil.ango.dev.common.document;

import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.ApiException;
import java.io.IOException;
import java.time.Duration;
import java.util.function.Function;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Guarda os ficheiros no Firebase Storage. É a única classe que sabe disso. */
@Component
class FirebaseStorage implements FileStorage {

	private static final Logger log = LoggerFactory.getLogger(FirebaseStorage.class);

	private static final String UPLOAD = "/upload/storage/v1/b/{bucket}/o?uploadType=media&name={key}";
	private static final String OBJECT = "/storage/v1/b/{bucket}/o/{key}";

	private final RestClient http;

	private final StorageCredentials credentials;

	private final String bucket;

	@Autowired
	FirebaseStorage(StorageCredentials credentials, AngoProperties properties) {
		this(RestClient.builder().requestFactory(withTimeout()), credentials, properties.firebase().storageBucket());
	}

	FirebaseStorage(RestClient.Builder builder, StorageCredentials credentials, String bucket) {
		this.http = builder.baseUrl("https://storage.googleapis.com").build();
		this.credentials = credentials;
		this.bucket = bucket;
	}

	/** Não espera para sempre por um serviço que não responde. */
	private static JdkClientHttpRequestFactory withTimeout() {
		JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory();
		factory.setReadTimeout(Duration.ofSeconds(30));
		return factory;
	}

	@Override
	public void write(String key, String contentType, byte[] content) {
		call((token) -> http.post()
			.uri(UPLOAD, bucket, key)
			.headers((headers) -> headers.setBearerAuth(token))
			.contentType(MediaType.parseMediaType(contentType))
			.body(content)
			.retrieve()
			.toBodilessEntity());
	}

	@Override
	public byte[] read(String key) {
		return call((token) -> http.get()
			.uri(OBJECT + "?alt=media", bucket, key)
			.headers((headers) -> headers.setBearerAuth(token))
			.retrieve()
			.body(byte[].class));
	}

	@Override
	public void delete(String key) {
		call((token) -> {
			try {
				return http.delete()
					.uri(OBJECT, bucket, key)
					.headers((headers) -> headers.setBearerAuth(token))
					.retrieve()
					.toBodilessEntity();
			}
			catch (HttpClientErrorException.NotFound alreadyGone) {
				return null;
			}
		});
	}

	/** O motivo fica no registo do servidor. Para fora vai uma mensagem que não diz que serviço é usado. */
	private <T> T call(Function<String, T> request) {
		try {
			return request.apply(credentials.token());
		}
		catch (IOException | RestClientException ex) {
			log.error("O armazenamento de ficheiros falhou", ex);
			throw new ApiException(HttpStatus.BAD_GATEWAY,
					"O armazenamento de documentos não está disponível. Tente novamente.");
		}
	}

}
