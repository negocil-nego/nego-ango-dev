package com.negocil.ango.dev.common.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record FormDefinition(@NotBlank @Size(max = 60) String id, @NotBlank @Size(max = 120) String name,
		@NotNull @Valid @Size(max = 50) List<@NotNull FormField> fields) {
}
