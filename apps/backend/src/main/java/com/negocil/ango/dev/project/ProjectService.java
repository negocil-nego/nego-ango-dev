package com.negocil.ango.dev.project;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.catalog.CatalogService;
import com.negocil.ango.dev.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.catalog.FormRules;
import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.common.Tokens;
import com.negocil.ango.dev.project.FlowGraph.GroupNode;
import com.negocil.ango.dev.project.FlowGraph.ServiceNode;
import com.negocil.ango.dev.webhook.WebhookUrlPolicy;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Projectos, rascunho do fluxo, publicação e credenciais. */
@Service
@Transactional
public class ProjectService {

	private final ProjectRepository projects;

	private final FlowVersionRepository versions;

	private final ApiCredentialRepository credentials;

	private final CatalogServiceRepository services;

	private final WebhookUrlPolicy webhookUrlPolicy;

	public ProjectService(ProjectRepository projects, FlowVersionRepository versions,
			ApiCredentialRepository credentials, CatalogServiceRepository services,
			WebhookUrlPolicy webhookUrlPolicy) {
		this.projects = projects;
		this.versions = versions;
		this.credentials = credentials;
		this.services = services;
		this.webhookUrlPolicy = webhookUrlPolicy;
	}

	/** O projecto com a sua última publicação, que pode não existir. */
	public record ProjectState(Project project, FlowVersion published) {
	}

	/** Devolvido uma única vez, porque a senha não fica guardada. */
	public record NewCredential(ApiCredential credential, String apiPassword) {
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

	public ProjectState create(User owner, String name, String description) {
		return state(projects.save(new Project(owner, name.strip(), description)));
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
		checkGraph(owner, graph);
		project.saveDraft(graph, revision);
		return state(project);
	}

	public ProjectState publish(User owner, UUID id) {
		Project project = lock(owner, id);
		FlowGraph graph = project.getDraft();
		checkGraph(owner, graph);
		FlowContent content = toContent(graph);
		int number = versions.findFirstByProjectOrderByNumberDesc(project).map(FlowVersion::getNumber).orElse(0) + 1;
		return new ProjectState(project, versions.save(new FlowVersion(project, number, graph, content)));
	}

	@Transactional(readOnly = true)
	public List<ApiCredential> listCredentials(User owner, UUID id) {
		return credentials.findByProjectOrderByIdDesc(find(owner, id));
	}

	public NewCredential createCredential(User owner, UUID id, String name) {
		Project project = find(owner, id);
		String password = Tokens.random("ps_", 32);
		ApiCredential credential = credentials
			.save(new ApiCredential(project, name.strip(), Tokens.random("ak_", 18), Tokens.sha256(password)));
		return new NewCredential(credential, password);
	}

	public void revokeCredential(User owner, UUID id, UUID credentialId) {
		credentials.findByUuidAndProject(credentialId, find(owner, id))
			.orElseThrow(() -> ApiException.notFound("Credencial não encontrada."))
			.revoke();
	}

	/** Usado pelos SDKs. A mensagem é sempre a mesma, para não ajudar quem tenta adivinhar. */
	@Transactional(readOnly = true)
	public Project authenticate(UUID projectId, String apiKey, String apiPassword) {
		return credentials.findActive(apiKey)
			.filter((credential) -> Tokens.matches(apiPassword, credential.getPasswordHash()))
			.map(ApiCredential::getProject)
			.filter((project) -> project.getUuid().equals(projectId))
			.orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Credenciais do projecto inválidas."));
	}

	private void checkGraph(User owner, FlowGraph graph) {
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

	private FlowContent toContent(FlowGraph graph) {
		Map<UUID, CatalogService> found = findServices(graph);
		List<FlowContent.Group> groups = graph.groups()
			.stream()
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

	private ProjectState state(Project project) {
		return new ProjectState(project, versions.findFirstByProjectOrderByNumberDesc(project).orElse(null));
	}

	private Project lock(User owner, UUID id) {
		return projects.findLockedByUuidAndOwnerAndDeletedAtIsNull(id, owner).orElseThrow(this::notFound);
	}

	private ApiException notFound() {
		return ApiException.notFound("Projecto não encontrado.");
	}

}
