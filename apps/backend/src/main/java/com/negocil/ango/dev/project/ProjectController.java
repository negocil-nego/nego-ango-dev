package com.negocil.ango.dev.project;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.project.ProjectService.NewCredential;
import com.negocil.ango.dev.project.ProjectService.ProjectState;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/client/projects")
public class ProjectController {

	private final ProjectService projects;

	public ProjectController(ProjectService projects) {
		this.projects = projects;
	}

	public record CreateRequest(@NotBlank @Size(max = 120) String name, @Size(max = 500) String description) {
	}

	public record UpdateRequest(@NotBlank @Size(max = 120) String name, @Size(max = 500) String description,
			@Size(max = 500) String webhookUrl) {
	}

	public record DraftRequest(@NotNull @Valid FlowGraph graph, int revision) {
	}

	public record CredentialRequest(@NotBlank @Size(max = 120) String name) {
	}

	public record ProjectSummary(UUID id, String name, String description, Integer publishedVersion,
			Instant publishedAt, Instant createdAt) {

		static ProjectSummary of(ProjectState state) {
			FlowVersion published = state.published();
			return new ProjectSummary(state.project().getUuid(), state.project().getName(),
					state.project().getDescription(), (published != null) ? published.getNumber() : null,
					(published != null) ? published.getPublishedAt() : null, state.project().getCreatedAt());
		}

	}

	public record ProjectDetails(UUID id, String name, String description, String webhookUrl, String webhookSecret,
			FlowGraph draft, int draftRevision, Integer publishedVersion, Instant publishedAt,
			boolean unpublishedChanges) {

		static ProjectDetails of(ProjectState state) {
			Project project = state.project();
			FlowVersion published = state.published();
			return new ProjectDetails(project.getUuid(), project.getName(), project.getDescription(),
					project.getWebhookUrl(), project.getWebhookSecret(), project.getDraft(),
					project.getDraftRevision(), (published != null) ? published.getNumber() : null,
					(published != null) ? published.getPublishedAt() : null,
					published == null || !published.getGraph().equals(project.getDraft()));
		}

	}

	public record CredentialResponse(UUID id, String name, String apiKey, String apiPassword, Instant createdAt,
			Instant revokedAt) {

		static CredentialResponse of(ApiCredential credential, String apiPassword) {
			return new CredentialResponse(credential.getUuid(), credential.getName(), credential.getApiKey(),
					apiPassword, credential.getCreatedAt(), credential.getRevokedAt());
		}

	}

	@GetMapping
	List<ProjectSummary> list(@AuthenticationPrincipal User user) {
		return projects.list(user).stream().map(ProjectSummary::of).toList();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	ProjectDetails create(@AuthenticationPrincipal User user, @Valid @RequestBody CreateRequest request) {
		return ProjectDetails.of(projects.create(user, request.name(), request.description()));
	}

	@GetMapping("/{id}")
	ProjectDetails get(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(projects.get(user, id));
	}

	@PutMapping("/{id}")
	ProjectDetails update(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@Valid @RequestBody UpdateRequest request) {
		return ProjectDetails
			.of(projects.update(user, id, request.name(), request.description(), request.webhookUrl()));
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void delete(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		projects.delete(user, id);
	}

	@PutMapping("/{id}/draft")
	ProjectDetails saveDraft(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@Valid @RequestBody DraftRequest request) {
		return ProjectDetails.of(projects.saveDraft(user, id, request.graph(), request.revision()));
	}

	@PostMapping("/{id}/publish")
	ProjectDetails publish(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(projects.publish(user, id));
	}

	@PostMapping("/{id}/webhook-secret")
	ProjectDetails renewWebhookSecret(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(projects.renewWebhookSecret(user, id));
	}

	@GetMapping("/{id}/credentials")
	List<CredentialResponse> credentials(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return projects.listCredentials(user, id)
			.stream()
			.map((credential) -> CredentialResponse.of(credential, null))
			.toList();
	}

	@PostMapping("/{id}/credentials")
	@ResponseStatus(HttpStatus.CREATED)
	CredentialResponse createCredential(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@Valid @RequestBody CredentialRequest request) {
		NewCredential created = projects.createCredential(user, id, request.name());
		return CredentialResponse.of(created.credential(), created.apiPassword());
	}

	@DeleteMapping("/{id}/credentials/{credentialId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void revokeCredential(@AuthenticationPrincipal User user, @PathVariable UUID id, @PathVariable UUID credentialId) {
		projects.revokeCredential(user, id, credentialId);
	}

}
