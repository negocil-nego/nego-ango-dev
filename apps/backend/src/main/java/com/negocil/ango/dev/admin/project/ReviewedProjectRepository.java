package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.project.ProjectStatus;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

/** Os projectos de todas as contas, sem os eliminados. */
public interface ReviewedProjectRepository extends JpaRepository<Project, Long> {

	record StatusTotal(ProjectStatus status, long total) {
	}

	@EntityGraph(attributePaths = "owner")
	@Query("""
			select p from Project p
			where p.deletedAt is null and p.review.status in :statuses
			  and (lower(p.name) like lower(concat('%', :search, '%'))
			   or lower(p.owner.name) like lower(concat('%', :search, '%'))
			   or lower(p.owner.email) like lower(concat('%', :search, '%')))
			""")
	Page<Project> search(String search, List<ProjectStatus> statuses, Pageable page);

	@Query("""
			select new com.negocil.ango.dev.admin.project.ReviewedProjectRepository$StatusTotal(p.review.status, count(p))
			from Project p where p.deletedAt is null group by p.review.status
			""")
	List<StatusTotal> countByStatus();

	Optional<Project> findByUuidAndDeletedAtIsNull(UUID uuid);

	/** Bloqueia o projecto, para uma publicação e uma resposta ao mesmo tempo seguirem em fila. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	Optional<Project> findLockedByUuidAndDeletedAtIsNull(UUID uuid);

}
