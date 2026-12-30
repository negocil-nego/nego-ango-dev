package com.negocil.ango.dev.client.publisher;

import com.negocil.ango.dev.client.document.DocumentUploads;
import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.document.Document;
import com.negocil.ango.dev.common.publisher.ProfileRequest;
import com.negocil.ango.dev.common.publisher.ProfileResponse;
import com.negocil.ango.dev.common.publisher.PublisherProfile;
import com.negocil.ango.dev.common.publisher.PublisherProfileRepository;
import com.negocil.ango.dev.common.publisher.ReviewStatus;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Os dados de quem publica, pedidos uma vez por conta. */
@Service
@Transactional
public class ProfileService {

	private final PublisherProfileRepository profiles;

	private final DocumentUploads documents;

	ProfileService(PublisherProfileRepository profiles, DocumentUploads documents) {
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

}
