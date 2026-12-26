package com.negocil.ango.dev.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Um campo de formulário, com a mesma forma que os SDKs recebem. */
public record FormField(@NotBlank @Size(max = 60) String id, @NotBlank @Size(max = 120) String name,
		@NotBlank @Pattern(regexp = "[a-zA-Z][a-zA-Z0-9_]{0,59}",
				message = "comece por uma letra e use só letras, números e _") String key,
		@NotNull FieldType type, boolean required, @Size(max = 500) String value, @Size(max = 300) String helpText,
		@Valid @Size(max = 100) List<@NotNull Option> options) {

	public record Option(@NotBlank @Size(max = 120) String label, @NotBlank @Size(max = 120) String value) {
	}

}
