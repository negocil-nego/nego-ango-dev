package com.negocil.ango.dev.common.publisher;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/** Os dados de quem publica. Os documentos são enviados antes, e aqui vai o id de cada um. */
public record ProfileRequest(@NotNull PublisherKind kind,
		@NotBlank(message = "Preencha este campo.") @Size(max = 120) String name,
		@NotBlank(message = "Preencha este campo.") @Email(message = "Indique um email válido.") @Size(max = 200) String email,
		@NotNull(message = "Preencha este campo.") @Pattern(regexp = "\\s*\\+?[0-9][0-9 ]{7,18}[0-9]\\s*",
				message = "Indique um telefone válido, como 923 000 000.") String phone,
		boolean commercial, @NotNull(message = "Envie este documento.") UUID identityDocumentId, UUID taxDocumentId) {

	public boolean needsTaxDocument() {
		return kind == PublisherKind.COMPANY || commercial;
	}

}
