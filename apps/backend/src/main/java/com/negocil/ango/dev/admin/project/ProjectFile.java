package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.admin.project.ProjectRow.ServiceLabel;
import com.negocil.ango.dev.common.auth.UserResponse;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.project.ProjectReview;
import com.negocil.ango.dev.common.project.ProjectStatus;
import com.negocil.ango.dev.common.publisher.ContractResponse;
import com.negocil.ango.dev.common.publisher.ProfileResponse;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Tudo o que o administrador precisa para responder a um projecto: o que é, de quem é e os documentos
 * enviados. O segredo do webhook e as credenciais não saem daqui.
 */
public record ProjectFile(UUID id, String name, String description, String webhookUrl, String baseUrl,
		Instant createdAt, ProjectStatus status, String rejectionReason, Instant submittedAt, Instant reviewedAt,
		String reviewedBy, Integer publishedVersion, Instant publishedAt, List<Group> groups, UserResponse owner,
		ProfileResponse profile) {

	public record Group(String name, List<ServiceEntry> services) {
	}

	/** {@code contract} fica vazio se o documento ainda não foi enviado. */
	public record ServiceEntry(ServiceLabel service, boolean needsContract, ContractResponse contract) {
	}

	static ProjectFile of(Project project, ProjectFlow flow, List<Group> groups, ProfileResponse profile) {
		ProjectReview review = project.getReview();
		return new ProjectFile(project.getUuid(), project.getName(), project.getDescription(), project.getWebhookUrl(),
				project.getSdk().getBaseUrl(), project.getCreatedAt(), review.getStatus(), review.getReason(),
				review.getSubmittedAt(), review.getReviewedAt(),
				(review.getReviewedBy() != null) ? review.getReviewedBy().getName() : null, flow.version(),
				flow.publishedAt(), groups, UserResponse.of(project.getOwner()), profile);
	}

}
