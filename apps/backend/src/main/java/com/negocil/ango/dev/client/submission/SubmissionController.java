package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.client.project.ProjectService;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.PageResponse;
import com.negocil.ango.dev.common.submission.Submission;
import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import com.negocil.ango.dev.common.webhook.WebhookDelivery;
import com.negocil.ango.dev.common.webhook.WebhookDeliveryRepository;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class SubmissionController {

	private final ProjectService projects;

	private final WebhookDeliveryRepository deliveries;

	public SubmissionController(ProjectService projects, WebhookDeliveryRepository deliveries) {
		this.projects = projects;
		this.deliveries = deliveries;
	}

	public record SubmissionRow(UUID id, String serviceName, String formName, Map<String, String> values,
			Map<String, String> metadata, Instant createdAt, DeliveryStatus webhookStatus, int webhookAttempts,
			String webhookError) {

		static SubmissionRow of(WebhookDelivery delivery) {
			Submission submission = delivery.getSubmission();
			return new SubmissionRow(submission.getUuid(), submission.getServiceName(), submission.getFormName(),
					submission.getFormValues(), submission.getMetadata(), submission.getCreatedAt(),
					delivery.getStatus(), delivery.getAttempts(), delivery.getLastError());
		}

	}

	@GetMapping("/api/client/projects/{id}/submissions")
	PageResponse<SubmissionRow> list(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@RequestParam(defaultValue = "0") int page) {
		return PageResponse.of(
				deliveries.findByProject(projects.find(user, id), PageRequest.of(Math.max(page, 0), 25)),
				SubmissionRow::of);
	}

}
