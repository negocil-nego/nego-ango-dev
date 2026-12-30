package com.negocil.ango.dev.admin.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/** Uma conta nova do painel. As dos clientes são criadas por eles, no web-client. */
record NewUserRequest(@NotBlank @Size(max = 120) String name, @NotBlank @Email @Size(max = 200) String email,
		@Size(max = 30) String phone, @NotNull(message = "Escolha um cargo.") UUID adminRoleId) {
}
