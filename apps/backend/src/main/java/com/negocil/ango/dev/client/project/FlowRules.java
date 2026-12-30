package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.catalog.FormRules;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.project.FlowContent;
import com.negocil.ango.dev.common.project.FlowGraph;
import com.negocil.ango.dev.common.project.FlowGraph.GroupNode;
import com.negocil.ango.dev.common.project.FlowGraph.ServiceNode;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Valida o desenho do fluxo e converte-o no conteúdo que os SDKs recebem. */
@Component
class FlowRules {

	private final CatalogServiceRepository services;

	FlowRules(CatalogServiceRepository services) {
		this.services = services;
	}

	void check(User owner, FlowGraph graph) {
		Set<String> nodeIds = new HashSet<>();
		Map<UUID, CatalogService> found = findServices(graph);
		for (GroupNode group : graph.groups()) {
			requireUnique(nodeIds, group.id());
			Set<UUID> inGroup = new HashSet<>();
			for (ServiceNode node : group.services()) {
				requireUnique(nodeIds, node.id());
				CatalogService service = found.get(node.serviceId());
				if (service == null || (service.getApprovedVersion() == null && !service.isOwnedBy(owner))) {
					throw ApiException.invalid("O grupo \"%s\" usa um serviço que não existe.".formatted(group.name()));
				}
				if (!inGroup.add(node.serviceId())) {
					throw ApiException.invalid("O grupo \"%s\" repete o mesmo serviço.".formatted(group.name()));
				}
				FormRules.checkDefinitions(node.forms());
			}
		}
	}

	private void requireUnique(Set<String> nodeIds, String id) {
		if (!nodeIds.add(id)) {
			throw ApiException.invalid("O fluxo tem elementos repetidos.");
		}
	}

	FlowContent toContent(FlowGraph graph) {
		Map<UUID, CatalogService> found = findServices(graph);
		List<FlowContent.Group> groups = graph.groups().stream()
			.filter(GroupNode::connected)
			.sorted(Comparator.comparingDouble(GroupNode::y).thenComparingDouble(GroupNode::x))
			.map((group) -> toContent(group, found))
			.toList();
		if (groups.isEmpty()) {
			throw ApiException.invalid("Ligue pelo menos um grupo ao início do fluxo.");
		}
		return new FlowContent(groups);
	}

	private FlowContent.Group toContent(GroupNode group, Map<UUID, CatalogService> found) {
		if (group.services().isEmpty()) {
			throw ApiException.invalid("O grupo \"%s\" ainda não tem serviços.".formatted(group.name()));
		}
		return new FlowContent.Group(group.id(), group.name(), group.services().stream().map((node) -> {
			CatalogService service = found.get(node.serviceId());
			if (!service.isAvailable()) {
				throw ApiException.invalid("O serviço \"%s\" ainda não está aprovado ou foi suspenso."
					.formatted(service.latestVersion().getName()));
			}
			String name = service.getApprovedVersion().getName();
			if (node.forms().isEmpty() || node.forms().stream().anyMatch((form) -> form.fields().isEmpty())) {
				throw ApiException
					.invalid("O serviço \"%s\" precisa de um formulário com pelo menos um campo.".formatted(name));
			}
			return new FlowContent.Service(service.getUuid(), name, service.getApprovedVersion().getLogo(),
					node.forms());
		}).toList());
	}

	private Map<UUID, CatalogService> findServices(FlowGraph graph) {
		Set<UUID> ids = graph.groups()
			.stream()
			.flatMap((group) -> group.services().stream())
			.map(ServiceNode::serviceId)
			.collect(Collectors.toSet());
		return services.findByUuidIn(ids).stream().collect(Collectors.toMap(CatalogService::getUuid, Function.identity()));
	}

}
