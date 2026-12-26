package com.negocil.ango.dev.submission;

import com.negocil.ango.dev.project.Project;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

	Optional<Submission> findByProjectAndIdempotencyKey(Project project, String idempotencyKey);

}
