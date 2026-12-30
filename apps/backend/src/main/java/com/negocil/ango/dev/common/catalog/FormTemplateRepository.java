package com.negocil.ango.dev.common.catalog;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FormTemplateRepository extends JpaRepository<FormTemplate, Long> {

	Optional<FormTemplate> findByUuid(UUID uuid);

	List<FormTemplate> findAllByOrderByNameAsc();

}
