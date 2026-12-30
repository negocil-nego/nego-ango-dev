package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.project.FlowGraph;
import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.project.ProjectStatus;
import java.time.Instant;
import java.util.UUID;

/** Um projecto aberto no editor, com o rascunho. */
public record ProjectDetails(UUID id, String name, String description, String webhookUrl, String webhookSecret,
		FlowGraph draft, int draftRevision, Integer publishedVersion, Instant publishedAt,
		boolean unpublishedChanges, UUID sdkId, boolean sdkIdEnabled, String baseUrl, ProjectStatus reviewStatus,
		String rejectionReason) {

	static ProjectDetails of(ProjectState state) {
		Project project = state.project();
		FlowVersion published = state.published();
		return new ProjectDetails(project.getUuid(), project.getName(), project.getDescription(),
				project.getWebhookUrl(), project.getWebhookSecret(), project.getDraft(),
				project.getDraftRevision(), (published != null) ? published.getNumber() : null,
				(published != null) ? published.getPublishedAt() : null,
				published == null || !published.getGraph().equals(project.getDraft()),
				project.getSdk().getId(), project.getSdk().isEnabled(),
				project.getSdk().getBaseUrl(), project.getReview().getStatus(),
				project.getReview().getReason());
	}

}
