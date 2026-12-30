package com.negocil.ango.dev.common.catalog;

import com.negocil.ango.dev.common.core.ApiException;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Regras das listas, dos campos dependentes e dos identificadores de um formulário. */
final class FieldRules {

	private FieldRules() {
	}

	static void check(String formName, List<FormField> fields) {
		Set<String> ids = new HashSet<>();
		// Só com os campos anteriores: assim um campo nunca depende de si próprio, nem em círculo.
		Map<String, FormField> previous = new HashMap<>();
		for (FormField field : fields) {
			requireNewId(formName, ids, field.id());
			field.allOptions()
				.stream()
				.filter((option) -> option.id() != null)
				.forEach((option) -> requireNewId(formName, ids, option.id()));
			checkDependence(field, previous);
			previous.put(field.id(), field);
		}
	}

	private static void requireNewId(String formName, Set<String> ids, String id) {
		if (!ids.add(id)) {
			throw ApiException.invalid("O formulário \"%s\" repete o identificador \"%s\".".formatted(formName, id));
		}
	}

	private static void checkDependence(FormField field, Map<String, FormField> previous) {
		FormField parent = previous.get(field.dependenceFormId());
		if (field.dependenceFormId() != null && parent == null) {
			throw ApiException.invalid(
					"O campo \"%s\" tem de ficar depois do campo de que depende.".formatted(field.name()));
		}
		if (field.type() == FieldType.SELECT) {
			checkOptions(field, field.options());
		}
		else if (field.type() == FieldType.SWITCH) {
			checkSwitch(field, parent);
		}
	}

	private static void checkSwitch(FormField field, FormField parent) {
		if (parent == null || parent.allOptions().isEmpty()) {
			throw ApiException
				.invalid("O campo \"%s\" tem de depender de um campo com opções.".formatted(field.name()));
		}
		Map<String, List<FormField.Option>> cases = new HashMap<>();
		for (FormField.SwitchCase item : (field.cases() != null) ? field.cases() : List.<FormField.SwitchCase>of()) {
			if (cases.put(item.optionId(), item.options()) != null) {
				throw ApiException
					.invalid("O campo \"%s\" tem duas listas para a mesma opção.".formatted(field.name()));
			}
		}
		for (FormField.Option option : parent.allOptions()) {
			List<FormField.Option> options = cases.remove(option.reference());
			if (options == null || options.isEmpty()) {
				throw ApiException.invalid("O campo \"%s\" precisa de opções para quando se escolhe \"%s\"."
					.formatted(field.name(), option.label()));
			}
			checkOptions(field, options);
		}
		if (!cases.isEmpty()) {
			throw ApiException.invalid("O campo \"%s\" tem opções para uma escolha que não existe em \"%s\"."
				.formatted(field.name(), parent.name()));
		}
	}

	private static void checkOptions(FormField field, List<FormField.Option> options) {
		if (options == null || options.isEmpty()) {
			throw ApiException.invalid("O campo \"%s\" precisa de pelo menos uma opção.".formatted(field.name()));
		}
		Set<String> values = new HashSet<>();
		for (FormField.Option option : options) {
			if (!values.add(option.value())) {
				throw ApiException
					.invalid("O campo \"%s\" repete a opção \"%s\".".formatted(field.name(), option.value()));
			}
		}
	}

}
