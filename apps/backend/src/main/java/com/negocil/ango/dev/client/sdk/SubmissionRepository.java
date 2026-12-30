package com.negocil.ango.dev.client.sdk;

import com.negocil.ango.dev.common.project.Project;
import com.negocil.ango.dev.common.submission.Submission;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

	Optional<Submission> findByProjectAndIdempotencyKey(Project project, String idempotencyKey);

}
