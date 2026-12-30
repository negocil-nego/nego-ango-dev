package com.negocil.ango.dev.client.project;

import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.core.ApiException;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** O backend que os SDKs usam quando a aplicação não indica o baseUrl. */
@Service
@Transactional
public class BaseUrlService {

	/** Fora destes, um endereço http:// mostrava a chave e a senha a quem estivesse na rede. */
	private static final Pattern LOCAL_HOST = Pattern
		.compile("localhost|(127|10|192\\.168|172\\.(1[6-9]|2\\d|3[01]))(\\.\\d{1,3}){2,3}");

	private final ProjectService projects;

	public BaseUrlService(ProjectService projects) {
		this.projects = projects;
	}

	public ProjectState change(User owner, UUID id, String baseUrl) {
		String url = (baseUrl == null || baseUrl.isBlank()) ? null : baseUrl.strip().replaceFirst("/+$", "");
		if (url != null && !isValid(url)) {
			throw ApiException.invalid(Map.of("baseUrl",
					"Indique um endereço https:// válido. O http:// só serve para a rede local."));
		}
		projects.lock(owner, id).getSdk().changeBaseUrl(url);
		return projects.get(owner, id);
	}

	static boolean isValid(String url) {
		try {
			URI uri = new URI(url);
			boolean clean = uri.getHost() != null && uri.getUserInfo() == null && uri.getQuery() == null
					&& uri.getFragment() == null;
			return clean && ("https".equals(uri.getScheme())
					|| ("http".equals(uri.getScheme()) && LOCAL_HOST.matcher(uri.getHost()).matches()));
		}
		catch (URISyntaxException exception) {
			return false;
		}
	}

}
