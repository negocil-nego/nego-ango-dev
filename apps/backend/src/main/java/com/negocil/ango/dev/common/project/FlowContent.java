package com.negocil.ango.dev.common.project;

import com.negocil.ango.dev.common.catalog.FormDefinition;
import java.util.List;
import java.util.UUID;
import java.util.function.Predicate;

/** O que os SDKs recebem: o fluxo publicado, já sem posições nem dados do editor. */
public record FlowContent(List<Group> groups) {

	public record Group(String id, String name, List<Service> services) {
	}

	public record Service(UUID id, String name, String logo, List<FormDefinition> forms) {
	}

	/** Retira os serviços que deixaram de estar disponíveis e os grupos que ficam vazios. */
	public FlowContent keepServices(Predicate<UUID> available) {
		return new FlowContent(groups.stream()
			.map((group) -> new Group(group.id(), group.name(),
					group.services().stream().filter((service) -> available.test(service.id())).toList()))
			.filter((group) -> !group.services().isEmpty())
			.toList());
	}

	public List<UUID> serviceIds() {
		return groups.stream().flatMap((group) -> group.services().stream()).map(Service::id).distinct().toList();
	}

}
