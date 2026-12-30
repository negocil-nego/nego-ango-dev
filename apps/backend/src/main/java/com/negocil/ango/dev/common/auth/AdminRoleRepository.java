package com.negocil.ango.dev.common.auth;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminRoleRepository extends JpaRepository<AdminRole, Long> {

	/** O cargo de acesso total aparece primeiro. */
	List<AdminRole> findAllByOrderByFullAccessDescNameAsc();

	Optional<AdminRole> findByUuid(UUID uuid);

	Optional<AdminRole> findByNameIgnoreCase(String name);

	/** Só há um, criado pela migração V15. */
	AdminRole findByFullAccessTrue();

}
