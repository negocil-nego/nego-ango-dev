package com.negocil.ango.dev.client.auth;

import com.negocil.ango.dev.client.auth.FirebaseTokenVerifier.FirebaseAccount;
import com.negocil.ango.dev.common.auth.Role;
import com.negocil.ango.dev.common.auth.User;
import com.negocil.ango.dev.common.auth.UserRepository;
import com.negocil.ango.dev.common.core.ApiException;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Encontra a conta de quem entrou com o Firebase, ou cria-a na primeira vez. */
@Component
class FirebaseAccounts {

	private final UserRepository users;

	FirebaseAccounts(UserRepository users) {
		this.users = users;
	}

	User findOrCreate(FirebaseAccount account) {
		User user = users.findByFirebaseUid(account.id())
			.orElseGet(() -> users.findByEmailIgnoreCase(account.email())
				.map((existing) -> link(existing, account))
				.orElseGet(() -> create(account)));
		requireActive(user);
		return user;
	}

	private void requireActive(User user) {
		if (!user.isActive()) {
			throw new ApiException(HttpStatus.FORBIDDEN, "Esta conta está desactivada.");
		}
	}

	/** Junta uma conta antiga à do Firebase. É seguro porque o Firebase confirmou que o email é da pessoa. */
	private User link(User user, FirebaseAccount account) {
		requireActive(user);
		if (user.getRole() == Role.ADMIN) {
			// O painel de administração entra com a senha do backend, que ficaria apagada.
			throw ApiException.conflict("Esta conta é de administração e entra com a senha do painel.");
		}
		user.linkFirebase(account.id());
		return users.save(user);
	}

	private User create(FirebaseAccount account) {
		String email = account.email().toLowerCase(Locale.ROOT);
		String username = freeUsername(email);
		String name = (account.name() != null && !account.name().isBlank()) ? account.name().strip() : username;
		return users.save(User.fromFirebase(account.id(), name.substring(0, Math.min(name.length(), 120)), username, email));
	}

	/** O início do email, só com os caracteres aceites. Se já estiver ocupado, junta um sufixo. */
	private String freeUsername(String email) {
		String base = email.substring(0, email.indexOf('@')).replaceAll("[^a-z0-9._-]", "");
		base = base.substring(0, Math.min(base.length(), 50));
		if (base.length() >= 3 && !users.existsByUsername(base)) {
			return base;
		}
		return (base.isEmpty() ? "conta" : base) + "-" + UUID.randomUUID().toString().substring(0, 8);
	}

}
