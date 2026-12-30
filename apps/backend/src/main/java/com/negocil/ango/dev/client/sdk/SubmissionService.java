package com.negocil.ango.dev.client.sdk;

import com.negocil.ango.dev.client.project.FlowVersionRepository;
import com.negocil.ango.dev.client.publisher.ContractService;
import com.negocil.ango.dev.common.catalog.CatalogServiceRepository;
import com.negocil.ango.dev.common.catalog.FormDefinition;
import com.negocil.ango.dev.common.catalog.FormRules;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.project.FlowContent;
import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.submission.Submission;
import com.negocil.ango.dev.common.webhook.WebhookOutbox;
import java.util.Collection;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** O que os SDKs podem fazer: ler o fluxo publicado e submeter um formulário. */
@Service
@Transactional
public class SubmissionService {

	private final SubmissionRepository submissions;

	private final FlowVersionRepository versions;

	private final CatalogServiceRepository services;

	private final ContractService contracts;

	private final WebhookOutbox outbox;

	public SubmissionService(SubmissionRepository submissions, FlowVersionRepository versions,
			CatalogServiceRepository services, ContractService contracts, WebhookOutbox outbox) {
		this.submissions = submissions;
		this.versions = versions;
		this.services = services;
		this.contracts = contracts;
		this.outbox = outbox;
	}

	@Transactional(readOnly = true)
	public SdkProject publishedProject(Project project) {
		FlowContent content = onlyAvailable(published(project).getContent());
		return SdkProject.of(project, content, authorized(project, content.serviceIds()));
	}

	public UUID submit(Project project, UUID serviceId, String formId, Map<String, String> values,
			Map<String, String> metadata, String idempotencyKey) {
		Submission repeated = submissions.findByProjectAndIdempotencyKey(project, idempotencyKey).orElse(null);
		if (repeated != null) {
			return repeated.getUuid();
		}
		FlowVersion version = published(project);
		FlowContent.Service service = onlyAvailable(version.getContent()).groups()
			.stream()
			.flatMap((group) -> group.services().stream())
			.filter((candidate) -> candidate.id().equals(serviceId))
			.filter((candidate) -> candidate.forms().stream().anyMatch((form) -> form.id().equals(formId)))
			.findFirst()
			.orElseThrow(() -> ApiException.invalid("Este serviço já não está disponível."));
		// A garantia está aqui e não no SDK: a aprovação é confirmada em cada envio, a partir do projectId.
		if (authorized(project, Set.of(serviceId)).isEmpty()) {
			throw ApiException.conflict("O serviço \"%s\" está em modo de teste.".formatted(service.name()));
		}
		FormDefinition form = service.forms()
			.stream()
			.filter((candidate) -> candidate.id().equals(formId))
			.findFirst()
			.orElseThrow();

		Submission submission = submissions.save(new Submission(project, version, service, form,
				FormRules.checkValues(form, values), metadata, idempotencyKey));
		outbox.add(submission);
		return submission.getUuid();
	}

	/** Um serviço só sai do modo de teste com o projecto aprovado e com o contrato aprovado. */
	private Set<UUID> authorized(Project project, Collection<UUID> serviceIds) {
		return project.getReview().isApproved() ? contracts.authorized(project.getOwner(), serviceIds) : Set.of();
	}

	private FlowVersion published(Project project) {
		return versions.findFirstByProjectOrderByNumberDesc(project)
			.orElseThrow(() -> ApiException.notFound("O projecto ainda não foi publicado."));
	}

	/** Um serviço suspenso pelo admin desaparece logo, sem o projecto ser publicado de novo. */
	private FlowContent onlyAvailable(FlowContent content) {
		Set<UUID> available = new HashSet<>(services.filterAvailable(content.serviceIds()));
		return content.keepServices(available::contains);
	}

}
