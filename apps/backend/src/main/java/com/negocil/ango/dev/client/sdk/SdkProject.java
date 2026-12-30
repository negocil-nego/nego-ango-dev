package com.negocil.ango.dev.client.sdk;

import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.project.FlowContent;
import com.negocil.ango.dev.common.project.Project;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/** O que os SDKs recebem: o fluxo publicado, com a indicação dos serviços que estão em modo de teste. */
public record SdkProject(UUID id, String name, List<Group> groups) {

	public record Group(String id, String name, List<Service> services) {
	}

	/** Em modo de teste, o formulário abre mas não se consegue enviar. */
	public record Service(UUID id, String name, String logo, boolean testMode, List<FormDefinition> forms) {
	}

	/** O modo de teste não fica gravado na publicação, por isso uma aprovação tem efeito imediato. */
	static SdkProject of(Project project, FlowContent content, Set<UUID> authorized) {
		return new SdkProject(project.getSdk().getId(), project.getName(), content.groups()
			.stream()
			.map((group) -> new Group(group.id(), group.name(), group.services()
				.stream()
				.map((service) -> new Service(service.id(), service.name(), service.logo(),
						!authorized.contains(service.id()), service.forms()))
				.toList()))
			.toList());
	}

}
