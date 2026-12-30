package com.negocil.ango.dev.admin.publisher;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.PageResponse;
import com.negocil.ango.dev.common.publisher.ProfileResponse;
import com.negocil.ango.dev.common.publisher.ReviewStatus;
import jakarta.validation.Valid;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** O administrador vê os dados de quem publica e responde. */
@RestController
@RequestMapping("/api/admin/profiles")
class AdminProfileController {

	private final ProfileReview profiles;

	private final AuditLog audit;

	AdminProfileController(ProfileReview profiles, AuditLog audit) {
		this.profiles = profiles;
		this.audit = audit;
	}

	@GetMapping
	@Requires(Permission.DOCUMENTS_VIEW)
	PageResponse<ProfileResponse> profiles(@RequestParam(defaultValue = "IN_REVIEW") ReviewStatus status,
			@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(profiles.list(status, ReviewAnswer.oldestFirst(page)), Function.identity());
	}

	@PostMapping("/{id}/approve")
	@Requires(Permission.DOCUMENTS_MANAGE)
	ProfileResponse approveProfile(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@RequestBody ReviewAnswer.Approval request) {
		return recorded(admin, AuditAction.PROFILE_APPROVED, profiles.approve(admin, id, request.revision()));
	}

	@PostMapping("/{id}/reject")
	@Requires(Permission.DOCUMENTS_MANAGE)
	ProfileResponse rejectProfile(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody ReviewAnswer.Rejection request) {
		return recorded(admin, AuditAction.PROFILE_REJECTED,
				profiles.reject(admin, id, request.revision(), request.reason().strip()));
	}

	private ProfileResponse recorded(User admin, AuditAction action, ProfileResponse profile) {
		audit.record(admin, action, profile.name());
		return profile;
	}

}
