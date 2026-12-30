package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.common.project.FlowVersion;
import com.negocil.ango.dev.common.project.Project;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

interface LatestFlowRepository extends Repository<FlowVersion, Long> {

	/** A última publicação de cada um destes projectos. Os que nunca foram publicados não aparecem. */
	@Query("""
			select v from FlowVersion v where v.project in :projects
			and v.number = (select max(o.number) from FlowVersion o where o.project = v.project)
			""")
	List<FlowVersion> findLatest(Collection<Project> projects);

}
