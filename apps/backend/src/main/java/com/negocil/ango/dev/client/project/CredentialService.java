package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.core.Tokens;
import com.negocil.ango.dev.common.project.Project;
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
		String password = newPassword();
		ApiCredential credential = credentials
			.save(new ApiCredential(project, name.strip(), Tokens.sha256(password)));
		return new NewCredential(credential, password);
	}

	public ApiCredential rotateKey(User owner, UUID id, UUID credentialId) {
		ApiCredential credential = find(owner, id, credentialId);
		credential.rotateApiKey();
		return credential;
	}

	public NewCredential rotatePassword(User owner, UUID id, UUID credentialId) {
		ApiCredential credential = find(owner, id, credentialId);
		String password = newPassword();
		credential.changePassword(Tokens.sha256(password));
		return new NewCredential(credential, password);
	}

	public ApiCredential disable(User owner, UUID id, UUID credentialId) {
		ApiCredential credential = find(owner, id, credentialId);
		credential.disable();
		return credential;
	}

	public ApiCredential enable(User owner, UUID id, UUID credentialId) {
		ApiCredential credential = find(owner, id, credentialId);
		credential.enable();
		return credential;
	}

	private ApiCredential find(User owner, UUID id, UUID credentialId) {
		return credentials.findByUuidAndProject(credentialId, projects.find(owner, id))
			.orElseThrow(() -> ApiException.notFound("Credencial não encontrada."));
	}

	private static String newPassword() {
		return Tokens.random("ps_", 32);
	}

	/** Usado pelos SDKs. A mensagem é sempre a mesma, para não ajudar quem tenta adivinhar. */
	@Transactional(readOnly = true)
	public Project authenticate(UUID projectId, String apiKey, String apiPassword) {
		return credentials.findActive(apiKey)
			.filter((credential) -> Tokens.matches(apiPassword, credential.getPasswordHash()))
			.map(ApiCredential::getProject)
			.filter((project) -> project.getSdk().accepts(projectId))
			.orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Credenciais do projecto inválidas."));
	}

}
