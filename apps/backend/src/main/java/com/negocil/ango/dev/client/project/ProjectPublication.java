package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.client.publisher.ProfileService;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.project.FlowContent;
import com.negocil.ango.dev.common.project.FlowGraph;
import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Transforma o rascunho numa versão nova, que passa logo a ser a dos SDKs. */
@Service
@Transactional
public class ProjectPublication {

	private final ProjectService projects;

	private final FlowVersionRepository versions;

	private final FlowRules flows;

	private final ProfileService profiles;

	ProjectPublication(ProjectService projects, FlowVersionRepository versions, FlowRules flows,
			ProfileService profiles) {
		this.projects = projects;
		this.versions = versions;
		this.flows = flows;
		this.profiles = profiles;
	}

	public ProjectState publish(User owner, UUID id) {
		Project project = projects.lock(owner, id);
		FlowGraph graph = project.getDraft();
		flows.check(owner, graph);
		FlowContent content = flows.toContent(graph);
		profiles.requireSubmitted(owner);
		project.submitForReview();
		int number = versions.findFirstByProjectOrderByNumberDesc(project).map(FlowVersion::getNumber).orElse(0) + 1;
		return new ProjectState(project, versions.save(new FlowVersion(project, number, graph, content)));
	}

}
