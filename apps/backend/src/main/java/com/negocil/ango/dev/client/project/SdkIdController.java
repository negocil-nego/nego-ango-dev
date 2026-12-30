package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/client/projects/{id}/sdk-id")
public class SdkIdController {

	private final SdkIdService sdkIds;

	public SdkIdController(SdkIdService sdkIds) {
		this.sdkIds = sdkIds;
	}

	@PostMapping("/rotate")
	ProjectDetails rotate(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(sdkIds.rotate(user, id));
	}

	@PostMapping("/disable")
	ProjectDetails disable(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(sdkIds.disable(user, id));
	}

	@PostMapping("/enable")
	ProjectDetails enable(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(sdkIds.enable(user, id));
	}

}
