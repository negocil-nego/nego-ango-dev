package com.negocil.ango.dev.common.publisher;

import com.negocil.ango.dev.common.auth.User;
import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface PublisherProfileRepository extends JpaRepository<PublisherProfile, Long> {

	Optional<PublisherProfile> findByOwner(User owner);

	/** Bloqueia o pedido até ao fim da transacção, para um envio e uma resposta ao mesmo tempo seguirem em fila. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<PublisherProfile> findByUuid(UUID uuid);

	@EntityGraph(attributePaths = { "owner", "identityDocument", "taxDocument" })
	Page<PublisherProfile> findByStatus(ReviewStatus status, Pageable page);

}
