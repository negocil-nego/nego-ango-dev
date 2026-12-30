package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.client.project.CredentialService.NewCredential;
import com.negocil.ango.dev.common.auth.User;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Cria o projecto já com a primeira credencial, na mesma transacção. */
@Service
@Transactional
public class ProjectCreation {

	private final ProjectService projects;

	private final CredentialService credentials;

	public ProjectCreation(ProjectService projects, CredentialService credentials) {
		this.projects = projects;
		this.credentials = credentials;
	}

	/** A senha da credencial só vai nesta resposta. */
	public record NewProject(UUID id, CredentialResponse credential) {
	}

	public NewProject create(User owner, String name, String description) {
		UUID id = projects.create(owner, name, description).getUuid();
		NewCredential created = credentials.create(owner, id, "Principal");
		return new NewProject(id, CredentialResponse.of(created));
	}

}
