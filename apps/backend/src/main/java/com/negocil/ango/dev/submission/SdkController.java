package com.negocil.ango.dev.submission;

import com.negocil.ango.dev.common.RateLimiter;
import com.negocil.ango.dev.config.AngoProperties;
import com.negocil.ango.dev.project.CredentialService;
import com.negocil.ango.dev.project.FlowContent;
import com.negocil.ango.dev.project.Project;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/projects/{projectId}")
@Tag(name = "SDK", description = "Rotas chamadas pelos SDKs, com a chave e a senha do projecto.")
public class SdkController {

	private final CredentialService credentials;

	private final SubmissionService submissions;

	private final RateLimiter rateLimiter;

	private final int limit;

	public SdkController(CredentialService credentials, SubmissionService submissions, RateLimiter rateLimiter,
			AngoProperties properties) {
		this.credentials = credentials;
		this.submissions = submissions;
		this.rateLimiter = rateLimiter;
		this.limit = properties.limits().sdkPerMinute();
	}

	public record SdkProject(UUID id, String name, List<FlowContent.Group> groups) {
	}

	public record SubmissionRequest(@NotNull UUID serviceId, @NotBlank @Size(max = 60) String formId,
			@NotNull @Size(max = 50) Map<String, String> values,
			@Size(max = 20) Map<@Size(max = 60) String, @Size(max = 500) String> metadata) {
	}

	public record SubmissionResponse(UUID submissionId) {
	}

	@GetMapping
	@Operation(summary = "Ler os serviços e formulários publicados")
	SdkProject project(@PathVariable UUID projectId, @RequestHeader("X-Api-Key") String apiKey,
			@RequestHeader("X-Api-Password") String apiPassword) {
		Project project = authenticate(projectId, apiKey, apiPassword);
		return new SdkProject(project.getUuid(), project.getName(), submissions.publishedContent(project).groups());
	}

	@PostMapping("/submissions")
	@ResponseStatus(HttpStatus.CREATED)
	@Operation(summary = "Submeter um formulário",
			description = "Repetir o pedido com o mesmo Idempotency-Key devolve a submissão já registada.")
	SubmissionResponse submit(@PathVariable UUID projectId, @RequestHeader("X-Api-Key") String apiKey,
			@RequestHeader("X-Api-Password") String apiPassword,
			@RequestHeader("Idempotency-Key") @NotBlank @Size(max = 100) String idempotencyKey,
			@Valid @RequestBody SubmissionRequest request) {
		Project project = authenticate(projectId, apiKey, apiPassword);
		try {
			return new SubmissionResponse(submit(project, request, idempotencyKey));
		}
		catch (DataIntegrityViolationException exception) {
			// Dois envios iguais ao mesmo tempo: o segundo encontra agora o que o primeiro gravou.
			return new SubmissionResponse(submit(project, request, idempotencyKey));
		}
	}

	private UUID submit(Project project, SubmissionRequest request, String idempotencyKey) {
		Map<String, String> metadata = (request.metadata() != null) ? request.metadata() : Map.of();
		return submissions.submit(project, request.serviceId(), request.formId(), request.values(), metadata,
				idempotencyKey);
	}

	private Project authenticate(UUID projectId, String apiKey, String apiPassword) {
		rateLimiter.check("sdk:" + projectId, limit);
		return credentials.authenticate(projectId, apiKey, apiPassword);
	}

}
