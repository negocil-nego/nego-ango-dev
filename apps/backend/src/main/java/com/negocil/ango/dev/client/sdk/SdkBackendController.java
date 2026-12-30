package com.negocil.ango.dev.client.sdk;

import com.negocil.ango.dev.client.project.CredentialService;
import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.RateLimiter;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** O primeiro pedido de um SDK sem baseUrl: pergunta à plataforma que backend usa o projecto. */
@RestController
@RequestMapping("/api/public/projects/{projectId}/backend")
@Tag(name = "SDK")
public class SdkBackendController {

	private final CredentialService credentials;

	private final RateLimiter rateLimiter;

	private final int limit;

	public SdkBackendController(CredentialService credentials, RateLimiter rateLimiter, AngoProperties properties) {
		this.credentials = credentials;
		this.rateLimiter = rateLimiter;
		this.limit = properties.limits().sdkPerMinute();
	}

	/** Vazio quando o projecto usa o backend da plataforma, que é o que respondeu. */
	public record SdkBackend(String baseUrl) {
	}

	@GetMapping
	@Operation(summary = "Saber que backend usa o projecto")
	SdkBackend backend(@PathVariable UUID projectId, @RequestHeader("X-Api-Key") String apiKey,
			@RequestHeader("X-Api-Password") String apiPassword) {
		rateLimiter.check("sdk:" + projectId, limit);
		return new SdkBackend(credentials.authenticate(projectId, apiKey, apiPassword).getSdk().getBaseUrl());
	}

}
