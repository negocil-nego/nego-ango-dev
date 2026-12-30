package com.negocil.ango.dev.client.auth;

import com.negocil.ango.dev.common.auth.Session;
import com.negocil.ango.dev.common.auth.SessionTokens;
import com.negocil.ango.dev.common.config.AngoProperties;
import com.negocil.ango.dev.common.core.RateLimiter;
import org.springframework.stereotype.Service;

/** A entrada com o Firebase. Acaba na mesma sessão que a entrada com a senha do backend. */
@Service
public class FirebaseSignIn {

	/** Muitas pessoas podem partilhar um endereço, por isso o limite por endereço é mais largo. */
	private static final int ADDRESS_FACTOR = 10;

	private final RateLimiter rateLimiter;

	private final AngoProperties properties;

	private final FirebaseTokenVerifier tokens;

	private final FirebaseAccounts accounts;

	private final SessionTokens sessions;

	FirebaseSignIn(RateLimiter rateLimiter, AngoProperties properties, FirebaseTokenVerifier tokens,
			FirebaseAccounts accounts, SessionTokens sessions) {
		this.rateLimiter = rateLimiter;
		this.properties = properties;
		this.tokens = tokens;
		this.accounts = accounts;
		this.sessions = sessions;
	}

	Session signIn(String idToken, String address) {
		rateLimiter.check("firebase:" + address, properties.limits().loginPerMinute() * ADDRESS_FACTOR);
		return sessions.create(accounts.findOrCreate(tokens.verify(idToken)));
	}

}
