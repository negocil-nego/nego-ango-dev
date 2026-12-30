package com.negocil.ango.dev.client.submission;

import com.negocil.ango.dev.common.webhook.WebhookDelivery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.repository.Repository;

/** Procura nas entregas, porque há uma por submissão e é lá que está o estado. */
interface SubmissionSearchRepository
		extends Repository<WebhookDelivery, Long>, JpaSpecificationExecutor<WebhookDelivery> {

	/** Lê as submissões da página no mesmo pedido à base de dados. */
	@Override
	@EntityGraph(attributePaths = "submission")
	Page<WebhookDelivery> findAll(Specification<WebhookDelivery> filter, Pageable pageable);

}
