package com.negocil.ango.dev.project;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlowVersionRepository extends JpaRepository<FlowVersion, Long> {

	Optional<FlowVersion> findFirstByProjectOrderByNumberDesc(Project project);

}
