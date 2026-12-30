package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.project.FlowVersion;
import java.time.Instant;
import java.util.UUID;

/** Um projecto na lista. */
public record ProjectSummary(UUID id, String name, String description, Integer publishedVersion,
		Instant publishedAt, Instant createdAt) {

	static ProjectSummary of(ProjectState state) {
		FlowVersion published = state.published();
		return new ProjectSummary(state.project().getUuid(), state.project().getName(),
				state.project().getDescription(), (published != null) ? published.getNumber() : null,
				(published != null) ? published.getPublishedAt() : null, state.project().getCreatedAt());
	}

}
