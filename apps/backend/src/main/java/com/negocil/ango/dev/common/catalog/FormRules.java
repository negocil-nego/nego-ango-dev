package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.core.ApiException;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Regras dos formulários que as anotações de validação não conseguem exprimir. */
public final class FormRules {

	private static final int MAX_VALUE_LENGTH = 2000;

	private FormRules() {
	}

	/** Confirma que a definição de cada formulário está coerente. */
	public static void checkDefinitions(List<FormDefinition> forms) {
		Set<String> formIds = new HashSet<>();
		for (FormDefinition form : forms) {
			if (!formIds.add(form.id())) {
				throw ApiException.invalid("Há dois formulários com o mesmo identificador.");
			}
			checkFields(form.name(), form.fields());
		}
	}

	public static void checkFields(String formName, List<FormField> fields) {
		Set<String> keys = new HashSet<>();
		for (FormField field : fields) {
			if (!keys.add(field.key())) {
				throw ApiException
					.invalid("O formulário \"%s\" repete a chave \"%s\".".formatted(formName, field.key()));
			}
		}
		FieldRules.check(formName, fields);
	}

	/**
	 * Valida os valores submetidos e devolve só os que pertencem ao formulário. Um campo que depende
	 * de outro por preencher é ignorado, porque a pessoa não o pôde preencher.
	 */
	public static Map<String, String> checkValues(FormDefinition form, Map<String, String> values) {
		Map<String, String> accepted = new LinkedHashMap<>();
		Map<String, String> errors = new LinkedHashMap<>();
		Set<String> filled = new HashSet<>();
		Map<String, FormField.Option> chosen = new HashMap<>();
		for (FormField field : form.fields()) {
			if (field.dependenceFormId() != null && !filled.contains(field.dependenceFormId())) {
				continue;
			}
			String raw = values.get(field.key());
			String value = (raw != null) ? raw.strip() : "";
			List<FormField.Option> options = field.optionsFor(chosen.get(field.dependenceFormId()));
			String error = checkValue(field, value, options);
			if (error != null) {
				errors.put(field.key(), error);
			}
			else if (!value.isEmpty()) {
				accepted.put(field.key(), value);
				filled.add(field.id());
				options.stream()
					.filter((option) -> option.value().equals(value))
					.findFirst()
					.ifPresent((option) -> chosen.put(field.id(), option));
			}
		}
		if (!errors.isEmpty()) {
			throw ApiException.invalid(errors);
		}
		return accepted;
	}

	private static String checkValue(FormField field, String value, List<FormField.Option> options) {
		if (value.isEmpty()) {
			return field.required() ? "Preencha este campo." : null;
		}
		if (value.length() > MAX_VALUE_LENGTH) {
			return "O valor é demasiado longo.";
		}
		return switch (field.type()) {
			case TEXT -> null;
			case NUMBER -> value.matches("-?\\d+(\\.\\d+)?") ? null : "Indique um número válido.";
			case AMOUNT -> (value.matches("\\d+(\\.\\d{1,2})?") && new BigDecimal(value).signum() > 0) ? null
					: "Indique um valor válido.";
			case SELECT, SWITCH -> options.stream().anyMatch((option) -> option.value().equals(value)) ? null
					: "Escolha uma opção.";
		};
	}

}
