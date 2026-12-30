package com.negocil.ango.dev.common.webhook;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OutboxRepository extends JpaRepository<OutboxEvent, Long> {

	/** O skip locked deixa várias instâncias do backend trabalharem sem enviarem o mesmo evento. */
	@Query(value = "select * from outbox_events order by id limit :limit for update skip locked", nativeQuery = true)
	List<OutboxEvent> lockNext(int limit);

}
