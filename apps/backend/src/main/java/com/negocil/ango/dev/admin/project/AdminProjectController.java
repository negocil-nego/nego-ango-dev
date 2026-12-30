package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.admin.audit.AuditAction;
import com.negocil.ango.dev.admin.audit.AuditLog;
import com.negocil.ango.dev.admin.config.Requires;
import com.negocil.ango.dev.common.auth.Permission;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.PageResponse;
import com.negocil.ango.dev.common.project.ProjectStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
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

@RestController
@RequestMapping("/api/admin/projects")
class AdminProjectController {

	private static final int PAGE_SIZE = 20;

	private final ProjectListing listing;

	private final ProjectAnswers answers;

	private final AuditLog audit;

	AdminProjectController(ProjectListing listing, ProjectAnswers answers, AuditLog audit) {
		this.listing = listing;
		this.answers = answers;
		this.audit = audit;
	}

	public record RejectRequest(@NotBlank @Size(max = 500) String reason) {
	}

	@GetMapping
	@Requires(Permission.PROJECTS_VIEW)
	PageResponse<ProjectRow> list(@RequestParam(defaultValue = "") String search,
			@RequestParam(required = false) ProjectStatus status, @RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(listing.list(search, status, page, PAGE_SIZE), Function.identity());
	}

	@GetMapping("/totals")
	@Requires(Permission.PROJECTS_VIEW)
	Map<ProjectStatus, Long> totals() {
		return listing.totals();
	}

	@GetMapping("/{id}")
	@Requires(Permission.PROJECTS_VIEW)
	ProjectFile get(@PathVariable UUID id) {
		return answers.get(id);
	}

	@PostMapping("/{id}/approve")
	@Requires(Permission.PROJECTS_MANAGE)
	ProjectFile approve(@AuthenticationPrincipal User admin, @PathVariable UUID id) {
		return recorded(admin, AuditAction.PROJECT_APPROVED, answers.approve(admin, id));
	}

	@PostMapping("/{id}/reject")
	@Requires(Permission.PROJECTS_MANAGE)
	ProjectFile reject(@AuthenticationPrincipal User admin, @PathVariable UUID id,
			@Valid @RequestBody RejectRequest request) {
		return recorded(admin, AuditAction.PROJECT_REJECTED, answers.reject(admin, id, request.reason().strip()));
	}

	private ProjectFile recorded(User admin, AuditAction action, ProjectFile project) {
		String target = project.name() + ", " + project.owner().email();
		audit.record(admin, action, target.substring(0, Math.min(target.length(), 200)));
		return project;
	}

}
