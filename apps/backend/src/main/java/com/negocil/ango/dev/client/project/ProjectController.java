package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.client.project.ProjectCreation.NewProject;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.project.FlowGraph;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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

	private final ProjectCreation creation;

	private final ProjectPublication publication;

	public ProjectController(ProjectService projects, ProjectCreation creation, ProjectPublication publication) {
		this.projects = projects;
		this.creation = creation;
		this.publication = publication;
	}

	public record CreateRequest(@NotBlank @Size(max = 120) String name, @Size(max = 500) String description) {
	}

	public record UpdateRequest(@NotBlank @Size(max = 120) String name, @Size(max = 500) String description,
			@Size(max = 500) String webhookUrl) {
	}

	public record DraftRequest(@NotNull @Valid FlowGraph graph, int revision) {
	}

	@GetMapping
	List<ProjectSummary> list(@AuthenticationPrincipal User user) {
		return projects.list(user).stream().map(ProjectSummary::of).toList();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	NewProject create(@AuthenticationPrincipal User user, @Valid @RequestBody CreateRequest request) {
		return creation.create(user, request.name(), request.description());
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
		return ProjectDetails.of(publication.publish(user, id));
	}

	@PostMapping("/{id}/webhook-secret")
	ProjectDetails renewWebhookSecret(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return ProjectDetails.of(projects.renewWebhookSecret(user, id));
	}

}
