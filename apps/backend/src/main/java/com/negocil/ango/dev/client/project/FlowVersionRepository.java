package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlowVersionRepository extends JpaRepository<FlowVersion, Long> {

	Optional<FlowVersion> findFirstByProjectOrderByNumberDesc(Project project);

}
