package com.negocil.ango.dev.common.auth;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(UUID id, String name, String username, String email, String phone, Role role, boolean active,
		Instant createdAt) {

	public static UserResponse of(User user) {
		return new UserResponse(user.getUuid(), user.getName(), user.getUsername(), user.getEmail(), user.getPhone(),
				user.getRole(), user.isActive(), user.getCreatedAt());
	}

}
