package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.admin.project.ProjectFile.Group;
import com.negocil.ango.dev.admin.project.ProjectFile.ServiceEntry;
import com.negocil.ango.dev.admin.project.ProjectRow.ServiceLabel;
import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.publisher.ContractResponse;
import com.negocil.ango.dev.common.publisher.ProfileResponse;
import com.negocil.ango.dev.common.publisher.PublisherProfileRepository;
import com.negocil.ango.dev.common.publisher.ServiceContractRepository;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Junta o projecto, o dono e os documentos numa só resposta. Chamar dentro de uma transacção. */
@Component
class ProjectFiles {

	private final LatestFlowRepository flows;

	private final CatalogServiceRepository services;

	private final ServiceContractRepository contracts;

	private final PublisherProfileRepository profiles;

	ProjectFiles(LatestFlowRepository flows, CatalogServiceRepository services, ServiceContractRepository contracts,
			PublisherProfileRepository profiles) {
		this.flows = flows;
		this.services = services;
		this.contracts = contracts;
		this.profiles = profiles;
	}

	ProjectFile of(Project project) {
		User owner = project.getOwner();
		ProjectFlow flow = ProjectFlow.of(project, flows.findLatest(List.of(project)).stream().findFirst().orElse(null));
		Map<UUID, CatalogService> catalog = services.findByUuidIn(flow.serviceIds())
			.stream()
			.collect(Collectors.toMap(CatalogService::getUuid, Function.identity()));
		Map<UUID, ContractResponse> sent = contracts.findByOwner(owner)
			.stream()
			.map(ContractResponse::of)
			.collect(Collectors.toMap(ContractResponse::serviceId, Function.identity()));
		List<Group> groups = flow.groups()
			.stream()
			.map((group) -> new Group(group.name(), group.serviceIds()
				.stream()
				.map(catalog::get)
				.filter(Objects::nonNull)
				.map((service) -> entry(owner, service, sent.get(service.getUuid())))
				.toList()))
			.toList();
		return ProjectFile.of(project, flow, groups, profiles.findByOwner(owner).map(ProfileResponse::of).orElse(null));
	}

	/** A mesma regra do ServiceContractRepository.filterAuthorized. */
	private static ServiceEntry entry(User owner, CatalogService service, ContractResponse contract) {
		boolean needsContract = owner.getRole() != Role.ADMIN && !service.isOwnedBy(owner);
		return new ServiceEntry(ServiceLabel.of(service), needsContract, contract);
	}

}
