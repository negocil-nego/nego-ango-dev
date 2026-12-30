package com.negocil.ango.dev.common.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record ServiceRequest(@NotNull UUID groupId, @NotBlank @Size(max = 120) String name,
		@Size(max = 500) @Pattern(regexp = "https://\\S+|/logos/[\\w.-]+",
				message = "indique um endereço https://") String logo,
		@Size(max = 60) @Pattern(regexp = "[A-Za-z0-9_]+", message = "use só letras, números e _") String value,
		@NotNull @Valid @Size(max = 20) List<@NotNull FormDefinition> forms) {
}
