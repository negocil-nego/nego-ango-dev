package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/client/projects/{id}/base-url")
public class BaseUrlController {

	private final BaseUrlService baseUrls;

	public BaseUrlController(BaseUrlService baseUrls) {
		this.baseUrls = baseUrls;
	}

	/** Vazio volta ao backend da plataforma. */
	public record BaseUrlRequest(@Size(max = 500) String baseUrl) {
	}

	@PutMapping
	ProjectDetails change(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@Valid @RequestBody BaseUrlRequest request) {
		return ProjectDetails.of(baseUrls.change(user, id, request.baseUrl()));
	}

}
