package com.negocil.ango.dev.common.webhook;

import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.submission.Submission;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/** Envia uma submissão ao sistema do cliente, com assinatura HMAC-SHA256. */
@Component
public class WebhookSender {

	private final WebhookUrlPolicy urlPolicy;

	private final JsonMapper jsonMapper;

	private final Duration timeout;

	private final HttpClient http;

	public WebhookSender(WebhookUrlPolicy urlPolicy, JsonMapper jsonMapper, AngoProperties properties) {
		this.urlPolicy = urlPolicy;
		this.jsonMapper = jsonMapper;
		this.timeout = properties.webhooks().timeout();
		// Um redireccionamento podia levar a um endereço que não foi verificado.
		this.http = HttpClient.newBuilder().connectTimeout(timeout).followRedirects(HttpClient.Redirect.NEVER).build();
	}

	public record Event(UUID id, String type, Instant createdAt, UUID projectId, Data data) {

		public record Data(UUID submissionId, UUID serviceId, String serviceName, String formId, String formName,
				Map<String, String> values, Map<String, String> metadata) {
		}

	}

	/** Lança IOException se o cliente não responder 2xx. */
	void send(WebhookDelivery delivery) throws IOException, InterruptedException {
		Submission submission = delivery.getSubmission();
		Project project = submission.getProject();
		URI uri = URI.create(project.getWebhookUrl());
		urlPolicy.checkDestination(uri.getHost());

		String body = jsonMapper.writeValueAsString(new Event(delivery.getUuid(), "submission.created",
				submission.getCreatedAt(), project.getUuid(),
				new Event.Data(submission.getUuid(), submission.getServiceId(), submission.getServiceName(),
						submission.getFormId(), submission.getFormName(), submission.getFormValues(),
						submission.getMetadata())));
		long timestamp = Instant.now().getEpochSecond();
		HttpRequest request = HttpRequest.newBuilder(uri)
			.timeout(timeout)
			.header("Content-Type", "application/json")
			.header("X-Nego-Event-Id", delivery.getUuid().toString())
			.header("X-Nego-Signature",
					"t=" + timestamp + ",v1=" + sign(timestamp + "." + body, project.getWebhookSecret()))
			.POST(HttpRequest.BodyPublishers.ofString(body))
			.build();
		int status = http.send(request, HttpResponse.BodyHandlers.discarding()).statusCode();
		if (status < 200 || status > 299) {
			throw new IOException("o sistema do cliente respondeu " + status);
		}
	}

	static String sign(String content, String secret) {
		try {
			Mac mac = Mac.getInstance("HmacSHA256");
			mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
			return HexFormat.of().formatHex(mac.doFinal(content.getBytes(StandardCharsets.UTF_8)));
		}
		catch (GeneralSecurityException exception) {
			throw new IllegalStateException(exception);
		}
	}

}
