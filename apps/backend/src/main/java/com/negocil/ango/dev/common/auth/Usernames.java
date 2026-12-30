package com.negocil.ango.dev.common.auth;

import java.util.UUID;
import org.springframework.stereotype.Component;

/** Escolhe o nome de utilizador de uma conta nova. */
@Component
public class Usernames {

	private final UserRepository users;

	Usernames(UserRepository users) {
		this.users = users;
	}

	/** O início do email, só com os caracteres aceites. Se já estiver ocupado, junta um sufixo. */
	public String fromEmail(String email) {
		String base = email.substring(0, email.indexOf('@')).replaceAll("[^a-z0-9._-]", "");
		base = base.substring(0, Math.min(base.length(), 50));
		if (base.length() >= 3 && !users.existsByUsername(base)) {
			return base;
		}
		return (base.isEmpty() ? "conta" : base) + "-" + UUID.randomUUID().toString().substring(0, 8);
	}

}
