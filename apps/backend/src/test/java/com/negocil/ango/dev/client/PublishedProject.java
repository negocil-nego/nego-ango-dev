package com.negocil.ango.dev.client;

import java.util.HashMap;
import java.util.Map;

/** Um projecto publicado, com o que é preciso para o usar como cliente e como SDK. */
record PublishedProject(String id, String sdkId, String webhookSecret, Map<String, String> credentials) {

	String clientPath() {
		return "/api/client/projects/" + id;
	}

	String sdkPath() {
		return "/api/public/projects/" + sdkId;
	}

	Map<String, String> headers(String idempotencyKey) {
		Map<String, String> headers = new HashMap<>(credentials);
		headers.put("Idempotency-Key", idempotencyKey);
		return headers;
	}

}
