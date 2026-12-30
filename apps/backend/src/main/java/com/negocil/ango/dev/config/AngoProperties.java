package com.negocil.ango.dev.config;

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

	public record Limits(int loginPerMinute, int sdkPerMinute) {
	}

	public record Firebase(String projectId) {
	}

}
