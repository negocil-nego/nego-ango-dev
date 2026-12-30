package com.negocil.ango.dev.common.auth;

import java.time.Instant;

/** O que a entrada devolve, tanto com a senha como com o Firebase. */
public record Session(String token, Instant expiresAt, UserResponse user) {
}
