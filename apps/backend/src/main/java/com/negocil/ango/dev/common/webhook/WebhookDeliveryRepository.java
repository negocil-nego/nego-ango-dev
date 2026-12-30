package com.negocil.ango.dev.common.webhook;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WebhookDeliveryRepository extends JpaRepository<WebhookDelivery, Long> {

	@EntityGraph(attributePaths = { "submission", "submission.project" })
	Optional<WebhookDelivery> findByUuid(UUID uuid);

	@EntityGraph(attributePaths = { "submission", "submission.project" })
	Page<WebhookDelivery> findByStatusOrderByUpdatedAtDesc(DeliveryStatus status, Pageable pageable);

}
