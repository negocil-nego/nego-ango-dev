package com.negocil.ango.dev.admin.publisher;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import com.negocil.ango.dev.common.publisher.ProfileResponse;
import com.negocil.ango.dev.common.publisher.PublisherProfile;
import com.negocil.ango.dev.common.publisher.PublisherProfileRepository;
import com.negocil.ango.dev.common.publisher.ReviewStatus;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** A resposta do administrador aos dados de quem publica. */
@Service
@Transactional
public class ProfileReview {

	private final PublisherProfileRepository profiles;

	ProfileReview(PublisherProfileRepository profiles) {
		this.profiles = profiles;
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
