package com.negocil.ango.dev.common.auth;

import java.util.List;
import java.util.UUID;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

/**
 * Lê o utilizador na base de dados a cada pedido. Assim, desactivar uma conta ou mudar o
 * perfil tem efeito imediato, sem esperar que o token expire.
 */
@Component
public class CurrentUserConverter implements Converter<Jwt, AbstractAuthenticationToken> {

	private final UserRepository users;

	public CurrentUserConverter(UserRepository users) {
		this.users = users;
	}

	@Override
	public AbstractAuthenticationToken convert(Jwt jwt) {
		User user = users.findByUuid(UUID.fromString(jwt.getSubject()))
			.filter(User::isActive)
			.orElseThrow(() -> new DisabledException("Conta inexistente ou desactivada."));
		return UsernamePasswordAuthenticationToken.authenticated(user, jwt,
				List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole())));
	}

}
