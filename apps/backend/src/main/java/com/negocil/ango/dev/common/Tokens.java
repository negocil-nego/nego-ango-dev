package com.negocil.ango.dev.common;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;

/** Geração e comparação de segredos aleatórios. */
public final class Tokens {

	private static final SecureRandom RANDOM = new SecureRandom();

	private Tokens() {
	}

	public static String random(String prefix, int bytes) {
		byte[] value = new byte[bytes];
		RANDOM.nextBytes(value);
		return prefix + Base64.getUrlEncoder().withoutPadding().encodeToString(value);
	}

	/**
	 * Serve só para segredos longos e aleatórios. As senhas escolhidas por pessoas usam
	 * BCrypt, que é lento de propósito.
	 */
	public static String sha256(String value) {
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(digest);
		}
		catch (NoSuchAlgorithmException exception) {
			throw new IllegalStateException(exception);
		}
	}

	/** Demora o mesmo tempo seja qual for o ponto em que os valores diferem. */
	public static boolean matches(String value, String expectedHash) {
		return MessageDigest.isEqual(sha256(value).getBytes(StandardCharsets.UTF_8),
				expectedHash.getBytes(StandardCharsets.UTF_8));
	}

}
