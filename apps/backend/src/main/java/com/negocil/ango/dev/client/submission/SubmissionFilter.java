package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.submission.Submission;
import com.negocil.ango.dev.common.webhook.DeliveryStatus;
import com.negocil.ango.dev.common.webhook.WebhookDelivery;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.hibernate.query.criteria.HibernateCriteriaBuilder;
import org.springframework.data.jpa.domain.Specification;

/** O que se escolheu por cima da tabela. Só o projecto é obrigatório; um campo nulo não filtra nada. */
record SubmissionFilter(Project project, String search, DeliveryStatus status, UUID service, Instant from) {

	/** Só os valores que a pessoa preencheu, sem as chaves dos campos. */
	private static final String VALUES = "cast(jsonb_path_query_array(?, '$.*') as text)";

	Specification<WebhookDelivery> toSpecification() {
		return (delivery, query, builder) -> {
			Path<Submission> submission = delivery.get("submission");
			List<Predicate> rules = new ArrayList<>();
			rules.add(builder.equal(submission.get("project"), project));
			if (status != null) {
				rules.add(builder.equal(delivery.get("status"), status));
			}
			if (service != null) {
				rules.add(builder.equal(submission.get("serviceId"), service));
			}
			if (from != null) {
				rules.add(builder.greaterThanOrEqualTo(submission.get("createdAt"), from));
			}
			if (!search.isEmpty()) {
				rules.add(matches(submission, (HibernateCriteriaBuilder) builder));
			}
			return builder.and(rules.toArray(Predicate[]::new));
		};
	}

	private Predicate matches(Path<Submission> submission, HibernateCriteriaBuilder builder) {
		// Quem procura "50%" quer mesmo esse texto: o % e o _ não funcionam como no SQL.
		String pattern = "%" + search.toLowerCase(Locale.ROOT).replaceAll("([\\\\%_])", "\\\\$1") + "%";
		return builder.or(builder.like(builder.lower(submission.get("serviceName")), pattern, '\\'),
				builder.like(builder.lower(submission.get("formName")), pattern, '\\'),
				builder.like(builder.lower(builder.sql(VALUES, String.class, submission.get("formValues"))), pattern,
						'\\'));
	}

}
