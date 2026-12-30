package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.project.Project;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ApiCredentialRepository extends JpaRepository<ApiCredential, Long> {

	List<ApiCredential> findByProjectOrderByIdDesc(Project project);

	Optional<ApiCredential> findByUuidAndProject(UUID uuid, Project project);

	@Query("""
			select c from ApiCredential c join fetch c.project p
			where c.apiKey = :apiKey and c.revokedAt is null and p.deletedAt is null
			""")
	Optional<ApiCredential> findActive(String apiKey);

}
