package com.negocil.ango.dev.admin.role;

import com.negocil.ango.dev.common.auth.Permission;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Set;

record RoleRequest(@NotBlank @Size(max = 60) String name, @Size(max = 200) String description,
		@NotEmpty(message = "Escolha pelo menos uma permissão.") Set<@NotNull Permission> permissions) {

	String cleanName() {
		return name.strip();
	}

	String cleanDescription() {
		return (description == null || description.isBlank()) ? null : description.strip();
	}

}
