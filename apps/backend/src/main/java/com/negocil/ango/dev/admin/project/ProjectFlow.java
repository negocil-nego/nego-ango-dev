package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.common.project.FlowContent;
import com.negocil.ango.dev.common.project.FlowGraph;
import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Os serviços de um projecto: os da última publicação ou, se nunca foi publicado, os do rascunho. */
record ProjectFlow(Integer version, Instant publishedAt, List<Group> groups) {

	record Group(String name, List<UUID> serviceIds) {
	}

	static ProjectFlow of(Project project, FlowVersion published) {
		if (published == null) {
			return new ProjectFlow(null, null, project.getDraft().groups().stream().map(ProjectFlow::group).toList());
		}
		return new ProjectFlow(published.getNumber(), published.getPublishedAt(),
				published.getContent().groups().stream().map(ProjectFlow::group).toList());
	}

	private static Group group(FlowGraph.GroupNode group) {
		return new Group(group.name(),
				group.services().stream().map(FlowGraph.ServiceNode::serviceId).distinct().toList());
	}

	private static Group group(FlowContent.Group group) {
		return new Group(group.name(), group.services().stream().map(FlowContent.Service::id).distinct().toList());
	}

	List<UUID> serviceIds() {
		return groups.stream().flatMap((group) -> group.serviceIds().stream()).distinct().toList();
	}

}
