package com.negocil.ango.dev.common.catalog;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceGroupRepository extends JpaRepository<ServiceGroup, Long> {

	Optional<ServiceGroup> findByUuid(UUID uuid);

	List<ServiceGroup> findAllByOrderByPositionAscNameAsc();

	boolean existsByNameIgnoreCase(String name);

}
