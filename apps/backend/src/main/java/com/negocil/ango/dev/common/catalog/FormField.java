package com.negocil.ango.dev.common.catalog;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Um campo de formulário, com a mesma forma que os SDKs recebem.
 *
 * @param dependenceFormId id do campo que tem de estar preenchido antes deste
 * @param cases num campo do tipo switch, as opções a mostrar para cada opção do campo de que depende
 */
public record FormField(@NotBlank @Size(max = 60) String id, @NotBlank @Size(max = 120) String name,
		@NotBlank @Pattern(regexp = "[a-zA-Z][a-zA-Z0-9_]{0,59}",
				message = "comece por uma letra e use só letras, números e _") String key,
		@NotNull FieldType type, boolean required, @Size(max = 500) String value, @Size(max = 300) String helpText,
		@Valid @Size(max = 100) List<@NotNull Option> options, @Size(max = 60) String dependenceFormId,
		@JsonProperty("switch") @Valid @Size(max = 100) List<@NotNull SwitchCase> cases) {

	public record Option(@Size(max = 60) String id, @NotBlank @Size(max = 120) String label,
			@NotBlank @Size(max = 120) String value) {

		/** As opções criadas antes de haver switch não têm id. Nessas, vale o valor. */
		String reference() {
			return (id != null) ? id : value;
		}

	}

	public record SwitchCase(@NotBlank @Size(max = 120) String optionId,
			@NotNull @Valid @Size(max = 100) List<@NotNull Option> options) {
	}

	/** Todas as opções que o campo pode vir a mostrar. */
	List<Option> allOptions() {
		return switch (type) {
			case SELECT -> (options != null) ? options : List.of();
			case SWITCH -> (cases != null) ? cases.stream().flatMap((item) -> item.options().stream()).toList()
					: List.of();
			default -> List.of();
		};
	}

	/** As opções a mostrar, sabendo a que foi escolhida no campo de que este depende. */
	List<Option> optionsFor(Option chosen) {
		if (type != FieldType.SWITCH) {
			return allOptions();
		}
		if (chosen == null || cases == null) {
			return List.of();
		}
		return cases.stream()
			.filter((item) -> item.optionId().equals(chosen.reference()))
			.findFirst()
			.map(SwitchCase::options)
			.orElse(List.of());
	}

}
