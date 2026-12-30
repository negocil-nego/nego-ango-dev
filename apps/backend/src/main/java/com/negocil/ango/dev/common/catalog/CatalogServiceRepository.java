package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.auth.User;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CatalogServiceRepository extends JpaRepository<CatalogService, Long> {

	Optional<CatalogService> findByUuid(UUID uuid);

	@EntityGraph(attributePaths = { "approvedVersion", "group", "owner" })
	List<CatalogService> findByUuidIn(Collection<UUID> uuids);

	@EntityGraph(attributePaths = { "approvedVersion", "group", "owner" })
	@Query("select s from CatalogService s where s.approvedVersion is not null and not s.suspended")
	List<CatalogService> findAvailable();

	@EntityGraph(attributePaths = { "group", "owner", "versions" })
	List<CatalogService> findByOwnerOrderByIdDesc(User owner);

	@EntityGraph(attributePaths = { "group", "owner", "versions" })
	List<CatalogService> findAllByOrderByIdDesc();

	@Query("""
			select v from ServiceVersion v join fetch v.service s join fetch s.group left join fetch s.owner
			where v.status = com.negocil.ango.dev.common.catalog.VersionStatus.IN_REVIEW
			order by v.submittedAt
			""")
	List<ServiceVersion> findInReview();

	@Query("select s.uuid from CatalogService s where s.uuid in :uuids and s.approvedVersion is not null and not s.suspended")
	List<UUID> filterAvailable(Collection<UUID> uuids);

	boolean existsByGroup(ServiceGroup group);

}
