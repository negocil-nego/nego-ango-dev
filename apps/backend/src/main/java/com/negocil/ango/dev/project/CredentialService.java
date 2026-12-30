package com.negocil.ango.dev.project;

import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.common.Tokens;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Credenciais com que as aplicações usam um projecto. */
@Service
@Transactional
public class CredentialService {

	private final ProjectService projects;

	private final ApiCredentialRepository credentials;

	public CredentialService(ProjectService projects, ApiCredentialRepository credentials) {
		this.projects = projects;
		this.credentials = credentials;
	}

	/** Devolvido uma única vez, porque a senha não fica guardada. */
	public record NewCredential(ApiCredential credential, String apiPassword) {
	}

	@Transactional(readOnly = true)
	public List<ApiCredential> list(User owner, UUID id) {
		return credentials.findByProjectOrderByIdDesc(projects.find(owner, id));
	}

	public NewCredential create(User owner, UUID id, String name) {
		Project project = projects.find(owner, id);
		String password = Tokens.random("ps_", 32);
		ApiCredential credential = credentials
			.save(new ApiCredential(project, name.strip(), Tokens.random("ak_", 18), Tokens.sha256(password)));
		return new NewCredential(credential, password);
	}

	public void revoke(User owner, UUID id, UUID credentialId) {
		credentials.findByUuidAndProject(credentialId, projects.find(owner, id))
			.orElseThrow(() -> ApiException.notFound("Credencial não encontrada."))
			.revoke();
	}

	/** Usado pelos SDKs. A mensagem é sempre a mesma, para não ajudar quem tenta adivinhar. */
	@Transactional(readOnly = true)
	public Project authenticate(UUID projectId, String apiKey, String apiPassword) {
		return credentials.findActive(apiKey)
			.filter((credential) -> Tokens.matches(apiPassword, credential.getPasswordHash()))
			.map(ApiCredential::getProject)
			.filter((project) -> project.getUuid().equals(projectId))
			.orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Credenciais do projecto inválidas."));
	}

}
