package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.project.FlowGraph;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.webhook.WebhookUrlPolicy;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Projectos e rascunho do fluxo. */
@Service
@Transactional
public class ProjectService {

	private final ProjectRepository projects;

	private final FlowVersionRepository versions;

	private final FlowRules flows;

	private final WebhookUrlPolicy webhookUrlPolicy;

	public ProjectService(ProjectRepository projects, FlowVersionRepository versions, FlowRules flows,
			WebhookUrlPolicy webhookUrlPolicy) {
		this.projects = projects;
		this.versions = versions;
		this.flows = flows;
		this.webhookUrlPolicy = webhookUrlPolicy;
	}

	@Transactional(readOnly = true)
	public List<ProjectState> list(User owner) {
		return projects.findByOwnerAndDeletedAtIsNullOrderByIdDesc(owner).stream().map(this::state).toList();
	}

	@Transactional(readOnly = true)
	public ProjectState get(User owner, UUID id) {
		return state(find(owner, id));
	}

	@Transactional(readOnly = true)
	public Project find(User owner, UUID id) {
		return projects.findByUuidAndOwnerAndDeletedAtIsNull(id, owner).orElseThrow(this::notFound);
	}

	Project create(User owner, String name, String description) {
		return projects.save(new Project(owner, name.strip(), description));
	}

	public ProjectState update(User owner, UUID id, String name, String description, String webhookUrl) {
		String url = (webhookUrl == null || webhookUrl.isBlank()) ? null : webhookUrl.strip();
		if (url != null) {
			webhookUrlPolicy.checkFormat(url);
		}
		Project project = lock(owner, id);
		project.update(name.strip(), description, url);
		return state(project);
	}

	public ProjectState renewWebhookSecret(User owner, UUID id) {
		Project project = lock(owner, id);
		project.renewWebhookSecret();
		return state(project);
	}

	public void delete(User owner, UUID id) {
		lock(owner, id).delete();
	}

	public ProjectState saveDraft(User owner, UUID id, FlowGraph graph, int revision) {
		Project project = lock(owner, id);
		flows.check(owner, graph);
		project.saveDraft(graph, revision);
		return state(project);
	}

	private ProjectState state(Project project) {
		return new ProjectState(project, versions.findFirstByProjectOrderByNumberDesc(project).orElse(null));
	}

	Project lock(User owner, UUID id) {
		return projects.findLockedByUuidAndOwnerAndDeletedAtIsNull(id, owner).orElseThrow(this::notFound);
	}

	private ApiException notFound() {
		return ApiException.notFound("Projecto não encontrado.");
	}

}
