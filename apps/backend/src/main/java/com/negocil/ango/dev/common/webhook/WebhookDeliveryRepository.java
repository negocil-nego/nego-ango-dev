package com.negocil.ango.dev.common.webhook;

import com.negocil.ango.dev.common.project.Project;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface WebhookDeliveryRepository extends JpaRepository<WebhookDelivery, Long> {

	@EntityGraph(attributePaths = { "submission", "submission.project" })
	Optional<WebhookDelivery> findByUuid(UUID uuid);

	@Query(value = "select d from WebhookDelivery d join fetch d.submission s where s.project = :project order by s.id desc",
			countQuery = "select count(s) from Submission s where s.project = :project")
	Page<WebhookDelivery> findByProject(Project project, Pageable pageable);

	@EntityGraph(attributePaths = { "submission", "submission.project" })
	Page<WebhookDelivery> findByStatusOrderByUpdatedAtDesc(DeliveryStatus status, Pageable pageable);

}
