package com.negocil.ango.dev.publisher;

import com.negocil.ango.dev.auth.Role;
import com.negocil.ango.dev.auth.User;
import com.negocil.ango.dev.common.ApiException;
import com.negocil.ango.dev.document.Document;
import com.negocil.ango.dev.document.DocumentService;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Os dados de quem publica, pedidos uma vez por conta. */
@Service
@Transactional
public class ProfileService {

	private final PublisherProfileRepository profiles;

	private final DocumentService documents;

	ProfileService(PublisherProfileRepository profiles, DocumentService documents) {
		this.profiles = profiles;
		this.documents = documents;
	}

	/**
	 * Para publicar basta ter enviado os dados: a análise não atrasa quem só quer experimentar, porque
	 * os serviços continuam em modo de teste. Os administradores não precisam de se identificar.
	 */
	@Transactional(readOnly = true)
	public void requireSubmitted(User owner) {
		if (owner.getRole() == Role.ADMIN) {
			return;
		}
		PublisherProfile profile = profiles.findByOwner(owner)
			.orElseThrow(() -> ApiException.conflict("Preencha os seus dados antes de publicar."));
		if (profile.getStatus() == ReviewStatus.REJECTED) {
			throw ApiException.conflict("Os seus dados foram recusados. Corrija-os antes de publicar.");
		}
	}

	@Transactional(readOnly = true)
	Optional<ProfileResponse> find(User owner) {
		return profiles.findByOwner(owner).map(ProfileResponse::of);
	}

	ProfileResponse submit(User owner, ProfileRequest request) {
		if (request.needsTaxDocument() && request.taxDocumentId() == null) {
			throw ApiException.invalid(Map.of("taxDocumentId", "Envie este documento."));
		}
		Document identity = documents.owned(owner, request.identityDocumentId());
		Document tax = request.needsTaxDocument() ? documents.owned(owner, request.taxDocumentId()) : null;
		PublisherProfile profile = profiles.findByOwner(owner).orElseGet(() -> new PublisherProfile(owner));
		profile.submit(request, identity, tax);
		return ProfileResponse.of(profiles.save(profile));
	}

	@Transactional(readOnly = true)
	Page<ProfileResponse> list(ReviewStatus status, Pageable page) {
		return profiles.findByStatus(status, page).map(ProfileResponse::of);
	}

	ProfileResponse approve(User admin, UUID id, int revision) {
		PublisherProfile profile = get(id);
		profile.approve(admin, revision);
		return ProfileResponse.of(profile);
	}

	ProfileResponse reject(User admin, UUID id, int revision, String reason) {
		PublisherProfile profile = get(id);
		profile.reject(admin, revision, reason);
		return ProfileResponse.of(profile);
	}

	private PublisherProfile get(UUID id) {
		return profiles.findByUuid(id).orElseThrow(() -> ApiException.notFound("Pedido não encontrado."));
	}

}
