package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.common.submission.Submission;
import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import com.negocil.ango.dev.common.webhook.WebhookDelivery;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

/** Uma linha da tabela de submissões, com o estado da entrega ao sistema do cliente. */
record SubmissionRow(UUID id, UUID serviceId, String serviceName, String formName, Map<String, String> values,
		Map<String, String> metadata, Instant createdAt, DeliveryStatus webhookStatus, int webhookAttempts,
		String webhookError) {

	static SubmissionRow of(WebhookDelivery delivery) {
		Submission submission = delivery.getSubmission();
		return new SubmissionRow(submission.getUuid(), submission.getServiceId(), submission.getServiceName(),
				submission.getFormName(), submission.getFormValues(), submission.getMetadata(),
				submission.getCreatedAt(), delivery.getStatus(), delivery.getAttempts(), delivery.getLastError());
	}

}
