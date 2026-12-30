package com.negocil.ango.dev.admin.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.project.Project;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** O administrador consulta um projecto e responde. */
@Service
@Transactional
public class ProjectAnswers {

	private final ReviewedProjectRepository projects;

	private final ProjectFiles files;

	ProjectAnswers(ReviewedProjectRepository projects, ProjectFiles files) {
		this.projects = projects;
		this.files = files;
	}

	@Transactional(readOnly = true)
	ProjectFile get(UUID id) {
		return files.of(found(projects.findByUuidAndDeletedAtIsNull(id)));
	}

	ProjectFile approve(User admin, UUID id) {
		Project project = found(projects.findLockedByUuidAndDeletedAtIsNull(id));
		project.getReview().approve(admin);
		return files.of(project);
	}

	ProjectFile reject(User admin, UUID id, String reason) {
		Project project = found(projects.findLockedByUuidAndDeletedAtIsNull(id));
		project.getReview().reject(admin, reason);
		return files.of(project);
	}

	private static Project found(Optional<Project> project) {
		return project.orElseThrow(() -> ApiException.notFound("Projecto não encontrado."));
	}

}
