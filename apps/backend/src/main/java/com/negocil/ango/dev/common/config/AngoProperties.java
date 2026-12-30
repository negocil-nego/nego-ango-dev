package com.negocil.ango.dev.common.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("ango")
public record AngoProperties(Jwt jwt, Seed seed, Webhooks webhooks, Limits limits, Firebase firebase) {

	public record Jwt(String secret, Duration ttl) {
	}

	public record Seed(boolean enabled, String adminPassword) {
	}

	public record Webhooks(boolean allowInsecure, Duration timeout) {
	}

	/** Os três últimos contam por conta e protegem as rotas dos documentos. */
	public record Limits(int loginPerMinute, int sdkPerMinute, int uploadsPerMinute, int opensPerMinute,
			int documentsPerMinute) {
	}

	/** O bucket e a conta de serviço servem só para guardar documentos. */
	public record Firebase(String projectId, String storageBucket, String credentialsFile) {
	}

}
