package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.client.project.ProjectService;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.PageResponse;
import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import java.time.Instant;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/client/projects/{id}/submissions")
class SubmissionController {

	private static final int PAGE_SIZE = 25;

	private final ProjectService projects;

	private final SubmissionSearchRepository submissions;

	private final SubmissionTotals totals;

	SubmissionController(ProjectService projects, SubmissionSearchRepository submissions, SubmissionTotals totals) {
		this.projects = projects;
		this.submissions = submissions;
		this.totals = totals;
	}

	/** As mais recentes aparecem primeiro. Cada filtro que não vier no pedido fica de fora. */
	@GetMapping
	PageResponse<SubmissionRow> list(@AuthenticationPrincipal User user, @PathVariable UUID id,
			@RequestParam(defaultValue = "") String search, @RequestParam(required = false) DeliveryStatus status,
			@RequestParam(required = false) UUID service, @RequestParam(required = false) Instant from,
			@RequestParam(defaultValue = "0") int page) {
		SubmissionFilter filter = new SubmissionFilter(projects.find(user, id), search.strip(), status, service, from);
		return PageResponse.of(
				submissions.findAll(filter.toSpecification(),
						PageRequest.of(Math.max(page, 0), PAGE_SIZE, Sort.by("submission.id").descending())),
				SubmissionRow::of);
	}

	/** Os números do projecto inteiro, sem filtros. */
	@GetMapping("/summary")
	SubmissionSummary summary(@AuthenticationPrincipal User user, @PathVariable UUID id) {
		return totals.of(projects.find(user, id));
	}

}
