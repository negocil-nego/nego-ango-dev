package com.negocil.ango.dev.common.publisher;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.catalog.CatalogService;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface ServiceContractRepository extends JpaRepository<ServiceContract, Long> {

	Optional<ServiceContract> findByOwnerAndService(User owner, CatalogService service);

	/** Bloqueia o pedido até ao fim da transacção, para um envio e uma resposta ao mesmo tempo seguirem em fila. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<ServiceContract> findByUuid(UUID uuid);

	@EntityGraph(attributePaths = { "owner", "service", "service.approvedVersion", "document" })
	List<ServiceContract> findByOwner(User owner);

	@EntityGraph(attributePaths = { "owner", "service", "service.approvedVersion", "document" })
	Page<ServiceContract> findByStatus(ReviewStatus status, Pageable page);

	/** Os administradores, e quem criou o serviço, não precisam de contrato. */
	@Query("""
			select s.uuid from CatalogService s where s.uuid in :serviceIds and (s.owner = :owner
			or exists (select 1 from User u where u = :owner and u.role = com.negocil.ango.dev.common.auth.Role.ADMIN)
			or exists (select 1 from ServiceContract c where c.service = s and c.owner = :owner
			and c.status = com.negocil.ango.dev.common.publisher.ReviewStatus.APPROVED))
			""")
	Set<UUID> filterAuthorized(User owner, Collection<UUID> serviceIds);

}
